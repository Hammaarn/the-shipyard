import {
  compute,
  draw,
  effect,
  geometry,
  sampler,
  storage,
  target,
  type Draw,
  type Gpu,
} from "vgpu";
import { sphere } from "vgpu/scene";
import type { ShippedVessel, VesselStatus, VesselType } from "@/types/member";
import { getPaintOption } from "@/lib/data/ship-stages";

import bakeShader from "./shaders/bake.wgsl";
import compositeWgsl from "./shaders/composite.wgsl";
import fftColWgsl from "./shaders/fft-col.wgsl";
import fftRowWgsl from "./shaders/fft-row.wgsl";
import oceanSurfaceWgsl from "./shaders/ocean-surface.wgsl";
import shipSurfaceWgsl from "./shaders/ship-surface.wgsl";
import skydomeWgsl from "./shaders/skydome.wgsl";
import sunShadeWgsl from "./shaders/sun-shade.wgsl";
import sprayWgsl from "./shaders/spray.wgsl";
import terrainWgsl from "./shaders/terrain.wgsl";
import spectrumInitWgsl from "./shaders/spectrum-init.wgsl";
import spectrumUpdateWgsl from "./shaders/spectrum-update.wgsl";
import {
  buildArchipelagoMeshSet,
  buildDockStageMeshSet,
  buildShipMeshSet,
  type MeshBuffers,
} from "./ship-mesh";
import { seasonOf, type Season } from "./swedish-light";
import { ARCHIPELAGO_PLACEMENTS, placementsFor, type Land } from "./land";
import { GROUND } from "./terrain";

export const OCEAN_CAMERA = {
  fov: 44,
  near: 1,
  far: 8000,
  position: [0, 17, 118] as const,
  target: [0, 2.2, 0] as const,
};

export const DEFAULT_PARAMS = {
  windSpeed: 22,
  windAngle: 18,
  amplitude: 3.8,
  patchSize: 265,
  heightScale: 32,
  choppyScale: 13,
  foamScale: 0.52,
  sunElevation: 7.0,
  sunAzimuth: 235,
  timeScale: 0.85,
};

export type OceanParams = typeof DEFAULT_PARAMS;
type Destroyable = { destroy(): void };
type Size = readonly [number, number];

export type OceanWeatherPreset = "calm" | "golden" | "fresh";

export interface ProjectedShipAnchor {
  id: string;
  mastX: number;
  mastY: number;
  hullX: number;
  hullY: number;
  isForeground: boolean;
  isDocked?: boolean;
  stage?: VesselStatus;
  visible: boolean;
}

export interface ProjectedLandmarkAnchor {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

/** Where one ship is and how far it is built. Hull units: keel is about -0.2, rail 0.35, masthead 2.3. */
export interface ShipPose {
  x: number;
  z: number;
  heading: number;
  scale?: number;
  lift?: number;
  ashore?: number;
  pitch?: number;
  /** Paint covers the hull only up to this height; raw oak above. */
  paintedTo?: number;
  accent?: [number, number, number];
  /** Show the hull only up to this height. */
  builtTo?: number;
  /** Show the sails only down to this height. */
  sailsDownTo?: number;
  hidden?: boolean;
}

/** One frame of direction: camera, light, sea and ship poses. */
export interface DirectorFrame {
  position: readonly [number, number, number];
  target: readonly [number, number, number];
  sunElevation?: number;
  sunAzimuth?: number;
  waves?: number;
  season?: Season;
  /** Where a hull has just hit the water, and how many seconds ago. */
  splash?: { x: number; z: number; heading: number; age: number; strength: number };
  poses?: Record<string, ShipPose>;
}

interface ShipEntity {
  pose?: ShipPose;
  vessel: ShippedVessel;
  solidDraw: Draw;
  sailsDraw: Draw | null;
  isDocked: boolean;
  laneZ: number;
  halfSpanX: number;
  phaseOffset: number;
  scale: number;
  draftOffset: number;
  mastHeightLocal: number;
  heading: number;
  hullAccent: [number, number, number];
  worldX: number;
  worldZ: number;
  speed?: number;
  lastX?: number;
  lastZ?: number;
}

const N = 256;
const COMPLEX_BYTES = N * N * 2 * 4;
const VEC4_BYTES = N * N * 4 * 4;
const GRID = 336;
const WORLD_SIZE = 1000;
const SKY_RADIUS = 6000;
const DEG = Math.PI / 180;
const CLEAR = [0.015, 0.02, 0.04, 1] as const;

const LTR_LANES = [
  { z: 28, halfSpanX: 52, phase: 0.22 },
  { z: -6, halfSpanX: 44, phase: 0.54 },
  { z: -42, halfSpanX: 46, phase: 0.84 },
] as const;

const RTL_LANES = [
  { z: 54, halfSpanX: 58, phase: 0.38 },
  { z: 42, halfSpanX: 64, phase: 0.78 },
] as const;

const HARBOR_BERTHS = [
  { harbor: "Smögen",    worldX: -48, worldZ: -14, heading: 0.36 },
  { harbor: "Sandhamn",  worldX: 50,  worldZ: -18, heading: -0.45 },
  { harbor: "Marstrand", worldX: -28, worldZ: -28, heading: 0.52 },
  { harbor: "Vaxholm",   worldX: 28,  worldZ: -32, heading: -0.28 },
] as const;

const CLASS_ACCENT: Record<VesselType, [number, number, number]> = {
  sloop: [0.22, 0.74, 0.97],
  schooner: [0.18, 0.82, 0.58],
  galleon: [0.92, 0.68, 0.24],
};

const CLASS_SCALE: Record<VesselType, number> = {
  sloop: 6.4,
  schooner: 7.6,
  galleon: 8.8,
};

const CLASS_MAST_LOCAL: Record<VesselType, number> = {
  sloop: 2.08,
  schooner: 2.32,
  galleon: 2.52,
};

export function buildOcean(gpu: Gpu, size: Size, options: { slipway: boolean; land: Land }) {
  const placements = placementsFor(options.slipway);
  const resources = new Set<object>();
  const own = <T extends object>(resource: T): T => {
    resources.add(resource);
    return resource;
  };
  const release = (resource: object): void => {
    resources.delete(resource);
    (resource as Destroyable).destroy();
  };

  try {
    const params: OceanParams = { ...DEFAULT_PARAMS };
    let simTime = 0;
    let realTime = 0;
    let season: Season = seasonOf(new Date());
    let splash: NonNullable<DirectorFrame["splash"]> | null = null;
    const NO_WAKE = [0, 0, 0, 0] as const;
    const seasonVec = () => [season.snow, season.ice, season.green, season.autumn] as const;
    const windDir = (): [number, number] => {
      const angle = params.windAngle * DEG;
      return [Math.cos(angle), Math.sin(angle)];
    };
    const sunDir = (): [number, number, number] => {
      const elevation = params.sunElevation * DEG;
      const azimuth = params.sunAzimuth * DEG;
      return [
        Math.cos(elevation) * Math.cos(azimuth),
        Math.sin(elevation),
        Math.cos(elevation) * Math.sin(azimuth),
      ];
    };
    const simUniform = (time: number) => ({
      windDir: windDir(),
      windSpeed: params.windSpeed,
      amplitude: params.amplitude,
      patchSize: params.patchSize,
      time,
      _pad: [0, 0],
    });
    const skyUniform = (
      viewProj: Float32Array,
      camPos: readonly [number, number, number],
      sun = sunDir()
    ) => ({ viewProj, camPos, radius: SKY_RADIUS, sunDir: sun, time: realTime });

    let h0 = own(storage(gpu, VEC4_BYTES, "read-write"));
    const specX = own(storage(gpu, COMPLEX_BYTES, "read-write"));
    const specY = own(storage(gpu, COMPLEX_BYTES, "read-write"));
    const specZ = own(storage(gpu, COMPLEX_BYTES, "read-write"));
    const tmpX = own(storage(gpu, COMPLEX_BYTES, "read-write"));
    const tmpY = own(storage(gpu, COMPLEX_BYTES, "read-write"));
    const tmpZ = own(storage(gpu, COMPLEX_BYTES, "read-write"));
    const displacement = own(storage(gpu, VEC4_BYTES, "read-write"));

    const initPass = compute(gpu, spectrumInitWgsl, {
      set: { h0, sim: simUniform(0) },
    });
    const updatePass = compute(gpu, spectrumUpdateWgsl, {
      set: { h0, specX, specY, specZ, sim: simUniform(0) },
    });
    const rowPass = compute(gpu, fftRowWgsl, {
      set: {
        inX: specX,
        inY: specY,
        inZ: specZ,
        outX: tmpX,
        outY: tmpY,
        outZ: tmpZ,
      },
    });
    const colPass = compute(gpu, fftColWgsl, {
      set: { inX: tmpX, inY: tmpY, inZ: tmpZ, disp: displacement },
    });

    const displacementTarget = own(
      target(gpu, { size: [N, N], format: "rgba16float" })
    );
    const displacementSampler = sampler(gpu, {
      addressModeU: "repeat",
      addressModeV: "repeat",
      minFilter: "linear",
      magFilter: "linear",
    });
    const bake = effect(gpu, bakeShader, {
      set: { disp: displacement },
    });

    let shipEntities: ShipEntity[] = [];
    const wakes = () =>
      Array.from({ length: 8 }, (_, i) => {
        const s = shipEntities.filter((e) => !e.isDocked && !e.pose?.hidden && (e.speed ?? 0) > 0.15)[i];
        return s ? ([s.worldX, s.worldZ, s.heading, s.scale * 1.15 * Math.min(1, (s.speed ?? 0) / 0.9)] as const) : NO_WAKE;
      });

    // Rock, trees and the ground map come from one height field
    const propMeshes = new Map(
      [...new Set(placements.map((p) => p.variant))].map((v) => [v, buildArchipelagoMeshSet(v)] as const)
    );
    const land = options.land.terrain;
    const casters = own(storage(gpu, land.ground.byteLength, "read"));
    casters.write(land.ground as Float32Array<ArrayBuffer>);
    const ground = own(storage(gpu, land.ground.byteLength, "read-write"));
    const shadePass = compute(gpu, sunShadeWgsl, { set: { casters, field: ground, sun: { dir: sunDir(), _pad: 0 } } });
    let shadedFor: readonly [number, number, number] | null = null;
    /** Shadows are worked out again only when the sun has moved about a sixth of a degree. */
    const refreshShade = () => {
      const s = sunDir();
      if (shadedFor && Math.hypot(s[0] - shadedFor[0], s[1] - shadedFor[1], s[2] - shadedFor[2]) < 0.003) return;
      shadedFor = s;
      shadePass.set({ sun: { dir: s, _pad: 0 } });
      shadePass.dispatch(GROUND.size / 8, GROUND.size / 8);
    };

    const skyGeometry = own(geometry(gpu, sphere({ radius: 1 })));
    const identity = new Float32Array(16);
    const skydome = draw(gpu, {
      shader: skydomeWgsl,
      geometry: skyGeometry,
      cull: "front",
      depth: { write: false, compare: "less-equal" },
      set: { u: skyUniform(identity, [0, 0, 0]) },
    });
    const ocean = draw(gpu, {
      shader: oceanSurfaceWgsl,
      cull: "none",
      constants: { GRID },
      vertices: 6 * GRID * GRID,
      set: {
        u: oceanUniform(identity, [0, 0, 0]),
        disp: displacementTarget,
        dispSamp: displacementSampler,
        ground,
      },
    });

    // Build shared 3D GPU geometries for each vessel hull class once
    const uploadMesh = (mesh: MeshBuffers, label: string) =>
      own(
        geometry(gpu, {
          label,
          buffers: [
            {
              attributes: {
                position: "float32x3",
                normal: "float32x3",
                color: "float32x3",
                matInfo: "float32x2",
              },
              data: mesh.vertexData as Float32Array<ArrayBuffer>,
            },
          ],
          indices: mesh.indices as Uint32Array<ArrayBuffer>,
        })
      );

    const meshSets = {
      sloop: (() => {
        const m = buildShipMeshSet("sloop");
        return {
          solid: uploadMesh(m.solid, "ship-sloop-solid"),
          sails: uploadMesh(m.sails, "ship-sloop-sails"),
        };
      })(),
      schooner: (() => {
        const m = buildShipMeshSet("schooner");
        return {
          solid: uploadMesh(m.solid, "ship-schooner-solid"),
          sails: uploadMesh(m.sails, "ship-schooner-sails"),
        };
      })(),
      galleon: (() => {
        const m = buildShipMeshSet("galleon");
        return {
          solid: uploadMesh(m.solid, "ship-galleon-solid"),
          sails: uploadMesh(m.sails, "ship-galleon-sails"),
        };
      })(),
    };

    const dockMeshSets = {
      sloop: {
        building: uploadMesh(buildDockStageMeshSet("sloop", "building").solid, "dock-sloop-keel"),
        setting_sail: uploadMesh(buildDockStageMeshSet("sloop", "setting_sail").solid, "dock-sloop-painted"),
      },
      schooner: {
        building: uploadMesh(buildDockStageMeshSet("schooner", "building").solid, "dock-schooner-keel"),
        setting_sail: uploadMesh(buildDockStageMeshSet("schooner", "setting_sail").solid, "dock-schooner-painted"),
      },
      galleon: {
        building: uploadMesh(buildDockStageMeshSet("galleon", "building").solid, "dock-galleon-keel"),
        setting_sail: uploadMesh(buildDockStageMeshSet("galleon", "setting_sail").solid, "dock-galleon-painted"),
      },
    };

    const archipelagoMeshSets = {
      slipway: (() => {
        const m = propMeshes.get("slipway") ?? buildArchipelagoMeshSet("slipway");
        return { solid: uploadMesh(m.solid, "slipway-solid"), sails: null };
      })(),
      fishing_cove: (() => {
        const m = propMeshes.get("fishing_cove") ?? buildArchipelagoMeshSet("fishing_cove");
        return {
          solid: uploadMesh(m.solid, "island-cove-solid"),
          sails: m.sails.vertexCount > 0 ? uploadMesh(m.sails, "island-cove-extra") : null,
        };
      })(),
      lighthouse_skerry: (() => {
        const m = propMeshes.get("lighthouse_skerry") ?? buildArchipelagoMeshSet("lighthouse_skerry");
        return {
          solid: uploadMesh(m.solid, "island-fyr-solid"),
          sails: m.sails.vertexCount > 0 ? uploadMesh(m.sails, "island-fyr-extra") : null,
        };
      })(),
      outer_reef: (() => {
        const m = propMeshes.get("outer_reef") ?? buildArchipelagoMeshSet("outer_reef");
        return {
          solid: uploadMesh(m.solid, "island-reef-solid"),
          sails: m.sails.vertexCount > 0 ? uploadMesh(m.sails, "island-reef-extra") : null,
        };
      })(),
      fishing_boat: (() => {
        const m = propMeshes.get("fishing_boat") ?? buildArchipelagoMeshSet("fishing_boat");
        return {
          solid: uploadMesh(m.solid, "fishing-boat-solid"),
          sails: m.sails.vertexCount > 0 ? uploadMesh(m.sails, "fishing-boat-pennant") : null,
        };
      })(),
    };


    function shipUniform(
      viewProj: Float32Array,
      camPos: readonly [number, number, number],
      entity: Pick<
        ShipEntity,
        "scale" | "heading" | "hullAccent" | "worldX" | "worldZ" | "draftOffset"
      >,
      time: number,
      sun = sunDir(),
      isStaticIsland = 0,
      pose?: ShipPose,
      part: "solid" | "sails" = "solid"
    ) {
      const cut = part === "solid" ? pose?.builtTo : pose?.sailsDownTo;
      return {
        reveal: [cut === undefined ? 0 : part === "solid" ? 1 : 2, cut ?? 0, pose?.paintedTo === undefined ? 0 : 1, pose?.paintedTo ?? 0] as const,
        season: seasonVec(),
        pose: [pose?.lift ?? 0, pose?.ashore ?? 0, pose?.pitch ?? 0, 0] as const,
        viewProj,
        camPos,
        shipScale: entity.scale,
        sunDir: sun,
        heading: entity.heading,
        hullAccent: entity.hullAccent,
        time,
        shipXZ: [entity.worldX, entity.worldZ] as const,
        worldSize: WORLD_SIZE,
        patchSize: params.patchSize,
        heightScale: params.heightScale,
        choppyScale: params.choppyScale,
        draftOffset: entity.draftOffset,
        isStaticIsland,
      };
    }

    const terrainUniform = (viewProj: Float32Array, camPos: readonly [number, number, number], sun = sunDir()) => ({
      viewProj,
      camPos,
      time: realTime,
      sunDir: sun,
      worldSize: WORLD_SIZE,
      season: seasonVec(),
    });
    const terrain = draw(gpu, {
      shader: terrainWgsl,
      cull: "none",
      label: "terrain",
      geometry: own(
        geometry(gpu, {
          label: "terrain",
          buffers: [
            {
              attributes: { position: "float32x3", normal: "float32x3" },
              data: land.vertexData as Float32Array<ArrayBuffer>,
            },
          ],
          indices: land.indices as Uint32Array<ArrayBuffer>,
        })
      ),
      set: { u: terrainUniform(identity, [0, 0, 0]), ground },
    });
    const FOREST = { scale: 1, heading: 0, hullAccent: [1, 1, 1] as [number, number, number], worldX: 0, worldZ: 0, draftOffset: 0 };
    const forest = draw(gpu, {
      shader: shipSurfaceWgsl,
      geometry: uploadMesh(options.land.forest, "forest"),
      cull: "none",
      label: "forest",
      set: {
        u: shipUniform(identity, [0, 0, 0], FOREST, 0, sunDir(), 1),
        disp: displacementTarget,
        dispSamp: displacementSampler,
        ground,
      },
    });
    const sprayUniform = (viewProj: Float32Array, camPos: readonly [number, number, number], sun = sunDir()) => ({
      viewProj,
      camPos,
      age: splash?.age ?? -1,
      sunDir: sun,
      strength: splash?.strength ?? 0,
      origin: [splash?.x ?? 0, 0.4, splash?.z ?? 0] as const,
      heading: splash?.heading ?? 0,
    });
    const spray = draw(gpu, {
      shader: sprayWgsl,
      vertices: 6,
      instances: 2600,
      blend: "alpha",
      depth: { write: false, compare: "less-equal" },
      label: "spray",
      set: { u: sprayUniform(identity, [0, 0, 0]) },
    });

    const islandDraws = placements.map((p) => {
      const geomSet = archipelagoMeshSets[p.variant];
      const staticFlag = p.isStatic ? 1.0 : 0.0;
      const initState = {
        scale: p.scale,
        heading: p.heading,
        hullAccent: [0.85, 0.3, 0.16] as [number, number, number],
        worldX: p.worldX,
        worldZ: p.worldZ,
        draftOffset: p.draftOffset,
      };
      const solidDraw = draw(gpu, {
        shader: shipSurfaceWgsl,
        geometry: geomSet.solid,
        cull: "none",
        label: `${p.id}-solid`,
        set: {
          u: shipUniform(identity, [0, 0, 0], initState, 0, sunDir(), staticFlag),
          disp: displacementTarget,
          dispSamp: displacementSampler,
          ground,
        },
      });
      const extraDraw =
        geomSet.sails !== null
          ? draw(gpu, {
              shader: shipSurfaceWgsl,
              geometry: geomSet.sails,
              cull: "none",
              label: `${p.id}-extra`,
              set: {
                u: shipUniform(identity, [0, 0, 0], initState, 0, sunDir(), staticFlag),
                disp: displacementTarget,
                dispSamp: displacementSampler,
                ground,
              },
            })
          : null;
      return { placement: p, solidDraw, extraDraw, staticFlag };
    });

    function setShips(vessels: readonly ShippedVessel[]) {
      let ltrCount = 0;
      let rtlCount = 0;
      let berthIdx = 0;

      const cruising = vessels.filter((v) => (v.stage ?? "shipped") === "shipped").slice(0, 7);
      const docked = vessels
        .filter((v) => v.stage === "building" || v.stage === "setting_sail")
        .slice(0, 6);

      const cruisingEntities: ShipEntity[] = cruising.map((vessel) => {
        const dirRight = vessel.direction !== "right-to-left";
        const idx = dirRight ? ltrCount++ : rtlCount++;
        const laneArr = dirRight ? LTR_LANES : RTL_LANES;
        const lane = laneArr[idx % laneArr.length];
        const stagger = Math.floor(idx / laneArr.length) * 0.21;
        const laneZ = lane.z;
        const halfSpanX = lane.halfSpanX;
        const heading = dirRight ? -0.14 : Math.PI + 0.14;
        const scale = CLASS_SCALE[vessel.type] ?? 7.4;
        const draftOffset = -0.11;
        const hullAccent = vessel.paintColor
          ? getPaintOption(vessel.paintColor).rgb
          : CLASS_ACCENT[vessel.type] ?? [0.2, 0.8, 0.6];
        const phaseOffset = (lane.phase + stagger) % 1;
        const geomSet = meshSets[vessel.type] ?? meshSets.schooner;

        const initState = {
          scale,
          heading,
          hullAccent,
          worldX: 0,
          worldZ: laneZ,
          draftOffset,
        };

        const solidDraw = draw(gpu, {
          shader: shipSurfaceWgsl,
          geometry: geomSet.solid,
          cull: "back",
          label: `ship-solid-${vessel.id}`,
          set: {
            u: shipUniform(identity, [0, 0, 0], initState, 0, sunDir(), 0),
            disp: displacementTarget,
            dispSamp: displacementSampler,
            ground,
          },
        });

        const sailsDraw = draw(gpu, {
          shader: shipSurfaceWgsl,
          geometry: geomSet.sails,
          cull: "none",
          label: `ship-sails-${vessel.id}`,
          set: {
            u: shipUniform(identity, [0, 0, 0], initState, 0, sunDir(), 0),
            disp: displacementTarget,
            dispSamp: displacementSampler,
            ground,
          },
        });

        return {
          vessel,
          solidDraw,
          sailsDraw,
          isDocked: false,
          laneZ,
          halfSpanX,
          phaseOffset,
          scale,
          draftOffset,
          mastHeightLocal: CLASS_MAST_LOCAL[vessel.type] ?? 2.3,
          heading,
          hullAccent,
          worldX: 0,
          worldZ: laneZ,
        };
      });

      const dockedEntities: ShipEntity[] = docked.map((vessel) => {
        const requestedHarbor = (vessel.harbor || "").toLowerCase();
        const matchingBerthIdx = HARBOR_BERTHS.findIndex((b) =>
          requestedHarbor.includes(b.harbor.toLowerCase())
        );
        const chosenIdx = matchingBerthIdx >= 0 ? matchingBerthIdx : berthIdx;
        const berth = HARBOR_BERTHS[(chosenIdx + Math.floor(berthIdx / HARBOR_BERTHS.length)) % HARBOR_BERTHS.length];
        const stackOffset = Math.floor(berthIdx / HARBOR_BERTHS.length) * 14;
        berthIdx++;

        const dockX = berth.worldX + (berth.worldX < 0 ? stackOffset : -stackOffset);
        const dockZ = berth.worldZ + (berthIdx % 2 === 0 ? 5 : -4);
        const dockStage = vessel.stage === "setting_sail" ? "setting_sail" : "building";
        const geom = (dockMeshSets[vessel.type] ?? dockMeshSets.schooner)[dockStage];
        const scale = (CLASS_SCALE[vessel.type] ?? 7.4) * 0.92;
        const draftOffset = dockStage === "building" ? -0.02 : -0.10;
        const hullAccent = vessel.paintColor
          ? getPaintOption(vessel.paintColor).rgb
          : CLASS_ACCENT[vessel.type] ?? [0.76, 0.22, 0.11];

        const initState = {
          scale,
          heading: berth.heading,
          hullAccent,
          worldX: dockX,
          worldZ: dockZ,
          draftOffset,
        };

        const solidDraw = draw(gpu, {
          shader: shipSurfaceWgsl,
          geometry: geom,
          cull: "none",
          label: `dock-solid-${vessel.id}`,
          set: {
            u: shipUniform(identity, [0, 0, 0], initState, 0, sunDir(), 0),
            disp: displacementTarget,
            dispSamp: displacementSampler,
            ground,
          },
        });

        return {
          vessel,
          solidDraw,
          sailsDraw: null,
          isDocked: true,
          laneZ: dockZ,
          halfSpanX: 0,
          phaseOffset: 0,
          scale,
          draftOffset,
          mastHeightLocal: dockStage === "building" ? 0.85 : (CLASS_MAST_LOCAL[vessel.type] ?? 2.1),
          heading: berth.heading,
          hullAccent,
          worldX: dockX,
          worldZ: dockZ,
        };
      });

      shipEntities = [...cruisingEntities, ...dockedEntities];
    }

    let hdr = own(
      target(gpu, {
        size: [size[0], size[1]],
        format: "rgba16float",
        depth: true,
        msaa: true,
      })
    );
    const linearSampler = sampler(gpu, {
      minFilter: "linear",
      magFilter: "linear",
    });
    const composite = effect(gpu, compositeWgsl, {
      set: { src: hdr, samp: linearSampler },
    });
    let destroyed = false;

    initPass.set({ sim: simUniform(0) });
    initPass.dispatch(N / 8, N / 8);

    return {
      params,
      get hdr() {
        return hdr;
      },
      skydome,
      ocean,
      get shipDraws(): readonly Draw[] {
        const list: Draw[] = [];
        for (const s of shipEntities) {
          if (s.pose?.hidden) continue;
          list.push(s.solidDraw);
          if (s.sailsDraw) list.push(s.sailsDraw);
        }
        for (const isl of islandDraws) {
          list.push(isl.solidDraw);
          if (isl.extraDraw) list.push(isl.extraDraw);
        }
        list.push(terrain, forest);
        return list;
      },
      get spray(): Draw | null {
        return splash && splash.age >= 0 && splash.age < 3.2 ? spray : null;
      },
      composite,
      clear: CLEAR,
      setShips,
      rebuildSpectrum() {
        const nextH0 = own(storage(gpu, VEC4_BYTES, "read-write"));
        try {
          const nextPass = compute(gpu, spectrumInitWgsl, {
            set: { h0: nextH0, sim: simUniform(0) },
          });
          nextPass.dispatch(N / 8, N / 8);
          updatePass.set({ h0: nextH0 });
        } catch (error) {
          rethrow(error, () => release(nextH0));
        }
        const previous = h0;
        h0 = nextH0;
        release(previous);
      },
      setConditionsPreset(preset: OceanWeatherPreset) {
        if (preset === "calm") {
          params.windSpeed = 14;
          params.amplitude = 2.6;
          params.heightScale = 20;
          params.choppyScale = 8;
          params.foamScale = 0.62;
          params.sunElevation = 9.5;
          params.timeScale = 0.62;
        } else if (preset === "fresh") {
          params.windSpeed = 29;
          params.amplitude = 4.6;
          params.heightScale = 40;
          params.choppyScale = 16;
          params.foamScale = 0.44;
          params.sunElevation = 5.5;
          params.timeScale = 1.08;
        } else {
          Object.assign(params, DEFAULT_PARAMS);
        }
        const nextH0 = own(storage(gpu, VEC4_BYTES, "read-write"));
        try {
          const nextPass = compute(gpu, spectrumInitWgsl, {
            set: { h0: nextH0, sim: simUniform(0) },
          });
          nextPass.dispatch(N / 8, N / 8);
          updatePass.set({ h0: nextH0 });
        } catch (error) {
          rethrow(error, () => release(nextH0));
        }
        const previous = h0;
        h0 = nextH0;
        release(previous);
      },
      direct(f: DirectorFrame) {
        if (f.sunElevation !== undefined) params.sunElevation = f.sunElevation;
        if (f.sunAzimuth !== undefined) params.sunAzimuth = f.sunAzimuth;
        if (f.waves !== undefined) {
          params.heightScale = DEFAULT_PARAMS.heightScale * f.waves;
          params.choppyScale = DEFAULT_PARAMS.choppyScale * f.waves;
        }
        if (f.season) season = f.season;
        splash = f.splash ?? null;
        for (const s of shipEntities) {
          const pose = f.poses?.[s.vessel.id];
          s.pose = pose;
          if (!pose) continue;
          s.worldX = pose.x;
          s.worldZ = pose.z;
          s.heading = pose.heading;
          if (pose.scale) s.scale = pose.scale;
          if (pose.accent) s.hullAccent = pose.accent;
        }
      },
      simulate(dt: number) {
        realTime += dt;
        simTime += dt * params.timeScale;
        updatePass.set({ sim: simUniform(simTime) });
        updatePass.dispatch(N / 8, N / 8);
        rowPass.dispatch(N, 1);
        colPass.dispatch(N, 1);
        bake.draw(displacementTarget);
        refreshShade();

        // Advance cruising ships along open lanes; docked harbor builds stay moored beside their cove
        for (const s of shipEntities) {
          if (s.pose || s.isDocked) continue;
          const loopSec = 64;
          const progress = ((realTime / loopSec) + s.phaseOffset) % 1;
          const dir = s.vessel.direction !== "right-to-left" ? 1 : -1;
          const x = dir * (-s.halfSpanX + progress * (s.halfSpanX * 2));
          s.worldX = x;
          s.worldZ = s.laneZ + Math.sin(progress * Math.PI * 2) * 2.0;
        }
        for (const s of shipEntities) {
          const moved = Math.hypot(s.worldX - (s.lastX ?? s.worldX), s.worldZ - (s.lastZ ?? s.worldZ));
          const now = dt > 0 && moved < 6 && !s.pose?.ashore ? moved / dt : 0;
          s.speed = (s.speed ?? 0) + (now - (s.speed ?? 0)) * Math.min(1, dt * 2);
          s.lastX = s.worldX;
          s.lastZ = s.worldZ;
        }
      },
      updateCamera(viewProj: Float32Array, camPos: Float32Array) {
        const position: [number, number, number] = [
          camPos[0],
          camPos[1],
          camPos[2],
        ];
        const sun = sunDir();
        skydome.set({ u: skyUniform(viewProj, position, sun) });
        ocean.set({ u: oceanUniform(viewProj, position, sun) });
        terrain.set({ u: terrainUniform(viewProj, position, sun) });
        forest.set({ u: shipUniform(viewProj, position, FOREST, realTime, sun, 1) });
        spray.set({ u: sprayUniform(viewProj, position, sun) });

        for (const isl of islandDraws) {
          const p = isl.placement;
          const u = shipUniform(
            viewProj,
            position,
            {
              scale: p.scale,
              heading: p.heading,
              hullAccent: [0.85, 0.3, 0.16],
              worldX: p.worldX,
              worldZ: p.worldZ,
              draftOffset: p.draftOffset,
            },
            realTime,
            sun,
            isl.staticFlag
          );
          isl.solidDraw.set({ u });
          isl.extraDraw?.set({ u });
        }

        for (const s of shipEntities) {
          s.solidDraw.set({ u: shipUniform(viewProj, position, s, realTime, sun, 0, s.pose, "solid") });
          s.sailsDraw?.set({ u: shipUniform(viewProj, position, s, realTime, sun, 0, s.pose, "sails") });
        }
      },
      projectShipAnchors(
        viewProj: Float32Array,
        width: number,
        height: number
      ): ProjectedShipAnchor[] {
        return shipEntities.map((s) => {
          const mastWorldY = (s.mastHeightLocal + s.draftOffset) * s.scale;
          const hullWorldY = (0.35 + s.draftOffset) * s.scale + (s.pose?.lift ?? 0);

          const mastProj = projectPoint(viewProj, s.worldX, mastWorldY, s.worldZ, width, height);
          const hullProj = projectPoint(viewProj, s.worldX, hullWorldY, s.worldZ, width, height);

          return {
            id: s.vessel.id,
            mastX: mastProj.x,
            mastY: mastProj.y,
            hullX: hullProj.x,
            hullY: hullProj.y,
            isForeground: !s.isDocked && s.laneZ >= 38,
            isDocked: s.isDocked,
            stage: s.vessel.stage || "shipped",
            visible:
              mastProj.visible &&
              mastProj.x >= 48 &&
              mastProj.x <= width - 48 &&
              mastProj.y >= 20 &&
              mastProj.y <= height - 20,
          };
        });
      },
      projectLandmarkAnchors(
        viewProj: Float32Array,
        width: number,
        height: number
      ): ProjectedLandmarkAnchor[] {
        return ARCHIPELAGO_PLACEMENTS.filter(
          (p) =>
            p.id === "island-smogen-cove" ||
            p.id === "island-landsort-fyr" ||
            p.id === "moored-fiskesnipa"
        ).map((p) => {
          const targetY =
            p.id === "island-landsort-fyr"
              ? 30
              : p.id === "island-smogen-cove"
              ? 22
              : 8;
          const proj = projectPoint(viewProj, p.worldX, targetY, p.worldZ, width, height);
          return {
            id: p.id,
            x: proj.x,
            y: proj.y,
            visible:
              proj.visible &&
              proj.x >= 36 &&
              proj.x <= width - 36 &&
              proj.y >= 20 &&
              proj.y <= height - 20,
          };
        });
      },
      resize(newSize: Size) {
        if (hdr.size[0] === newSize[0] && hdr.size[1] === newSize[1]) return;
        const next = own(
          target(gpu, {
            size: [newSize[0], newSize[1]],
            format: "rgba16float",
            depth: true,
            msaa: true,
          })
        );
        try {
          composite.set({ src: next, samp: linearSampler });
        } catch (error) {
          rethrow(error, () => release(next));
        }
        const previous = hdr;
        hdr = next;
        release(previous);
      },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        const owned = [...resources].reverse();
        resources.clear();
        destroyResources(owned);
      },
    };

    function oceanUniform(
      viewProj: Float32Array,
      camPos: readonly [number, number, number],
      sun = sunDir()
    ) {
      return {
        viewProj,
        camPos,
        worldSize: WORLD_SIZE,
        sunDir: sun,
        patchSize: params.patchSize,
        heightScale: params.heightScale,
        choppyScale: params.choppyScale,
        foamScale: params.foamScale,
        time: realTime,
        season: seasonVec(),
        splash: [splash?.x ?? 0, splash?.z ?? 0, splash?.age ?? -1, splash?.strength ?? 0] as const,
        wakes: wakes(),
      };
    }
  } catch (error) {
    rethrow(error, () => destroyResources([...resources].reverse()));
  }
}

function projectPoint(
  m: Float32Array,
  wx: number,
  wy: number,
  wz: number,
  width: number,
  height: number
) {
  const cx = m[0] * wx + m[4] * wy + m[8] * wz + m[12];
  const cy = m[1] * wx + m[5] * wy + m[9] * wz + m[13];
  const cw = m[3] * wx + m[7] * wy + m[11] * wz + m[15];
  if (cw <= 0.1) {
    return { x: -1000, y: -1000, visible: false };
  }
  const ndcX = cx / cw;
  const ndcY = cy / cw;
  return {
    x: (ndcX * 0.5 + 0.5) * width,
    y: (0.5 - ndcY * 0.5) * height,
    visible: ndcX >= -1.2 && ndcX <= 1.2 && ndcY >= -1.2 && ndcY <= 1.2,
  };
}

export type OceanScene = ReturnType<typeof buildOcean>;

function destroyResources(resources: readonly object[]): void {
  const errors: unknown[] = [];
  for (const resource of resources) {
    try {
      (resource as Destroyable).destroy();
    } catch (error) {
      errors.push(error);
    }
  }
  if (errors.length) throw errors[0];
}

function rethrow(error: unknown, cleanup: () => void): never {
  try {
    cleanup();
  } catch {
    // Cleanup must not replace the construction, rebuild, or resize error.
  }
  throw error;
}
