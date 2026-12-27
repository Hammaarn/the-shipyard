import type { DirectorFrame, ShipPose } from "@/components/ocean/fft-ocean-scene";
import { AMBIENT_SAILING_VESSELS } from "@/lib/data/community-data";
import { getPaintOption } from "@/lib/data/ship-stages";
import type { ShippedVessel, VesselPaintId, VesselType } from "@/types/member";

export type Vec3 = readonly [number, number, number];

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ramp = (v: number, from: number, to: number) => {
  const t = clamp01((v - from) / (to - from));
  return t * t * (3 - 2 * t);
};
export const mix3 = (a: Vec3, b: Vec3, t: number): Vec3 => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
];

/** The slipway in world space. Must match SLIPWAY in fft-ocean-scene.ts. */
const SLIP = { x: -30, z: 24, scale: 9, heading: -0.3 };
const FWD = { x: Math.cos(SLIP.heading), z: -Math.sin(SLIP.heading) };
const SLOPE = 0.2143;
export const HERO_SCALE = 7;

/** Where the ship leaves the ways, then the course it steers out to open sea. */
const COURSE: readonly (readonly [number, number])[] = [
  [-10, 30.2],
  [6, 33],
  [26, 30],
  [44, 14],
  [54, -14],
  [58, -60],
];

function coursePoint(t: number): { x: number; z: number } {
  const n = COURSE.length - 1;
  const f = clamp01(t) * n;
  const i = Math.min(n - 1, Math.floor(f));
  const u = f - i;
  const p = (k: number) => COURSE[Math.min(n, Math.max(0, k))];
  const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
  const cr = (k: 0 | 1) =>
    0.5 *
    (2 * b[k] +
      (c[k] - a[k]) * u +
      (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u +
      (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u);
  return { x: cr(0), z: cr(1) };
}

/** slide 0..1 runs down the ways, sail 0..1 follows the course. */
export function hullPose(slide: number, sail: number): Pick<ShipPose, "x" | "z" | "heading" | "lift" | "ashore" | "pitch" | "scale"> {
  if (sail > 0) {
    const a = coursePoint(sail);
    const b = coursePoint(sail + 0.012);
    const turn = Math.atan2(-(b.z - a.z), b.x - a.x);
    const heading = sail > 0.985 ? undefined : turn;
    return { ...a, heading: mix(SLIP.heading, heading ?? turn, ramp(sail, 0, 0.12)), lift: 0, ashore: 0, pitch: 0, scale: HERO_SCALE };
  }
  const local = mix(-1.1, 2.21, slide);
  const rail = 0.66 - (local + 2.7) * SLOPE;
  const ashore = 1 - ramp(local, 0.9, 1.9);
  return {
    x: SLIP.x + FWD.x * SLIP.scale * local,
    z: SLIP.z + FWD.z * SLIP.scale * local,
    heading: SLIP.heading,
    lift: Math.max(0, rail * SLIP.scale + 2.35),
    ashore,
    pitch: -Math.atan(SLOPE) * ashore,
    scale: HERO_SCALE,
  };
}

export interface BuildState {
  /** 0..1 frames raised, planked, rigged, painted, sails set */
  frames: number;
  planks: number;
  rig: number;
  paint: number;
  sails: number;
  slide: number;
  sail: number;
}

export function heroPoses(s: BuildState, paint: VesselPaintId): Record<string, ShipPose> {
  const at = hullPose(s.slide, s.sail);
  const accent = getPaintOption(paint).rgb;
  const paintedTo = mix(-0.4, 0.7, s.paint);
  const underSail = s.sails > 0;
  return {
    "hero-ribs": { ...at, accent, builtTo: mix(-0.35, 0.6, s.frames), hidden: s.planks >= 1 },
    "hero-hull": {
      ...at,
      accent,
      paintedTo,
      builtTo: s.planks < 1 ? mix(-0.36, 0.44, s.planks) : mix(0.44, 2.5, s.rig),
      hidden: s.planks <= 0 || underSail,
    },
    "hero-full": { ...at, accent, sailsDownTo: mix(2.5, 0.2, s.sails), hidden: !underSail },
  };
}

export function heroVessels(type: VesselType, name: string): ShippedVessel[] {
  const base = { ...AMBIENT_SAILING_VESSELS[0], type, name, isAmbient: false, paintColor: undefined };
  return [
    { ...base, id: "hero-ribs", stage: "building" },
    { ...base, id: "hero-hull", stage: "setting_sail" },
    { ...base, id: "hero-full", stage: "shipped" },
  ];
}

/** The three patrol boats keep to the outer lanes, clear of the yard. */
export function ambientPoses(time: number): Record<string, ShipPose> {
  const lane = (phase: number, span: number, z: number, dir: 1 | -1): ShipPose => {
    const p = (time / 90 + phase) % 1;
    return { x: dir * mix(-span, span, p), z: z + Math.sin(p * 6.28) * 2, heading: dir > 0 ? -0.14 : Math.PI + 0.14 };
  };
  return {
    "ambient-kustfararen": lane(0.62, 70, -34, 1),
    "ambient-horisont": lane(0.35, 62, -12, -1),
    "ambient-nordstjarnan": lane(0.55, 86, -56, 1),
  };
}

/** Keeps any three ships on the outer lanes, whoever they belong to. */
export function fleetPoses(ids: readonly string[], time: number): Record<string, ShipPose> {
  const lanes = Object.values(ambientPoses(time));
  return Object.fromEntries(ids.slice(0, lanes.length).map((id, i) => [id, lanes[i]]));
}

export interface Shot {
  position: Vec3;
  target: Vec3;
  sunElevation: number;
  sunAzimuth: number;
  waves: number;
}

export function blendShots(a: Shot, b: Shot, t: number): Omit<DirectorFrame, "poses"> {
  return {
    position: mix3(a.position, b.position, t),
    target: mix3(a.target, b.target, t),
    sunElevation: mix(a.sunElevation, b.sunElevation, t),
    sunAzimuth: mix(a.sunAzimuth, b.sunAzimuth, t),
    waves: mix(a.waves, b.waves, t),
  };
}

type Framing = Pick<Shot, "position" | "target" | "waves">;

export const WIDE: readonly Framing[] = [
  { position: [4, 13, 112], target: [-4, 26, 0], waves: 0.8 },
  { position: [-22, 11, 62], target: [-51, 7, 18], waves: 0.55 },
  { position: [-27, 9, 60], target: [-50, 9, 18], waves: 0.5 },
  { position: [20, 9, 78], target: [2, 8, 22], waves: 0.75 },
  { position: [34, 9, 42], target: [58, 16, -18], waves: 0.55 },
];

/** Phones see a narrow slice, so the camera stands further back and keeps the subject above the text. */
export const TALL: readonly Framing[] = [
  { position: [-22, 15, 128], target: [-24, 22, 0], waves: 0.8 },
  { position: [-26, 15, 92], target: [-36, -4, 18], waves: 0.55 },
  { position: [-26, 14, 88], target: [-37, -3, 18], waves: 0.5 },
  { position: [10, 12, 100], target: [-2, 3, 22], waves: 0.75 },
  { position: [70, 11, 62], target: [77, 21, -18], waves: 0.55 },
];

export const YARD: Shot = { position: [-22, 11, 66], target: [-38, 9, 18], sunElevation: 9, sunAzimuth: 240, waves: 0.5 };
export const SEA: Shot = { position: [2, 8, 76], target: [14, 8, 20], sunElevation: 9.5, sunAzimuth: 238, waves: 0.8 };

/** How far the ship has come at a point of the voyage, 0 to 4. */
export function buildAt(p: number): BuildState {
  return {
    frames: ramp(p, 0.3, 1.0),
    planks: ramp(p, 1.1, 1.65),
    rig: ramp(p, 1.55, 1.95),
    paint: ramp(p, 1.8, 2.15),
    sails: ramp(p, 2.72, 3.05),
    slide: Math.pow(ramp(p, 2.25, 2.72), 1.4),
    sail: ramp(p, 2.68, 4.1),
  };
}
