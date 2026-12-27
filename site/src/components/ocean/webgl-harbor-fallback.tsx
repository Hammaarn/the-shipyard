"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { ShipModel } from "@/components/ui/ship-model";
import { getPaintOption } from "@/lib/data/ship-stages";
import type { ShippedVessel } from "@/types/member";
import type {
  OceanWeatherPreset,
  ProjectedLandmarkAnchor,
  ProjectedShipAnchor,
} from "./fft-ocean-scene";

interface WebglHarborFallbackProps {
  vessels: readonly ShippedVessel[];
  weatherPreset?: OceanWeatherPreset;
  onAnchorsUpdate?: (anchors: ProjectedShipAnchor[]) => void;
  onLandmarksUpdate?: (landmarks: ProjectedLandmarkAnchor[]) => void;
  onSelectVessel?: (vessel: ShippedVessel) => void;
  onSelectHarborIsland?: (islandId: string) => void;
}

const LANE_Z = [-8, -18, -28, -38] as const;
const LANE_HALF_SPAN_X = [18, 22, 26, 30] as const;
const WEBGL_HARBOR_DOCKS = [
  { harbor: "Smögen", pos: [-11.5, -18.5] as const, rot: 0.45 },
  { harbor: "Sandhamn", pos: [12.5, -22.5] as const, rot: -0.45 },
  { harbor: "Marstrand", pos: [-7.0, -25.0] as const, rot: 0.3 },
  { harbor: "Vaxholm", pos: [7.5, -26.0] as const, rot: -0.3 },
] as const;

const oceanVert = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;

  float evalWaveY(float x, float z, float t) {
    float tMod = t * 1.25;
    float swell = 0.18 * sin(0.35 * z + 0.45 * tMod) + 0.12 * sin(0.22 * z + 0.28 * x + 0.38 * tMod);
    float chop = 0.07 * sin(0.9 * x + 0.7 * z + 1.2 * tMod) + 0.05 * sin(1.1 * x - 0.8 * z + 0.95 * tMod);
    float crossWave = 0.09 * sin(0.28 * x - 0.18 * z + 0.3 * tMod);
    return swell + chop + crossWave;
  }

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    worldPos.y += evalWaveY(worldPos.x, worldPos.z, uTime);
    vWorldPos = worldPos.xyz;
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const oceanFrag = /* glsl */ `
  uniform vec3 uSunDir;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;

  void main() {
    vec3 normal = normalize(cross(dFdx(vWorldPos), dFdy(vWorldPos)));
    if (normal.y < 0.0) normal = -normal;

    float depthFactor = clamp(-vWorldPos.z / 70.0, 0.0, 1.0);
    const vec3 deep = vec3(0.015, 0.048, 0.085);
    const vec3 shallow = vec3(0.036, 0.185, 0.215);
    vec3 baseColor = mix(shallow, deep, depthFactor);

    float fresnel = pow(1.0 - max(dot(normal, vViewDir), 0.0), 4.0);
    vec3 skyGlow = vec3(0.62, 0.34, 0.19);
    vec3 color = mix(baseColor, skyGlow, fresnel * 0.55);

    vec3 reflected = reflect(-uSunDir, normal);
    float spec = pow(max(dot(reflected, vViewDir), 0.0), 96.0);
    color += vec3(1.1, 0.65, 0.32) * spec * 1.4;

    float dist = length(cameraPosition - vWorldPos);
    float fog = smoothstep(35.0, 95.0, dist);
    color = mix(color, vec3(0.07, 0.11, 0.17), fog);

    gl_FragColor = vec4(color, 1.0);
  }
`;

function NocturnalOceanSurface({ weatherPreset = "golden" }: { weatherPreset?: OceanWeatherPreset }) {
  const matRef = useRef<THREE.ShaderMaterial | null>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(-0.65, 0.14, -0.75).normalize() },
    }),
    []
  );

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(140, 120, 96, 80);
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0, -28);
    return geo;
  }, []);

  useFrame(({ clock }) => {
    if (matRef.current) {
      const speed = weatherPreset === "fresh" ? 1.45 : weatherPreset === "calm" ? 0.6 : 1.0;
      matRef.current.uniforms.uTime.value = clock.getElapsedTime() * speed;
    }
  });

  return (
    <mesh geometry={geometry}>
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={oceanVert}
        fragmentShader={oceanFrag}
        extensions={{ derivatives: true } as never}
      />
    </mesh>
  );
}

function SailingWebglFleet({
  vessels,
  onAnchorsUpdate,
  onLandmarksUpdate,
  onSelectVessel,
}: {
  vessels: readonly ShippedVessel[];
  onAnchorsUpdate?: (anchors: ProjectedShipAnchor[]) => void;
  onLandmarksUpdate?: (landmarks: ProjectedLandmarkAnchor[]) => void;
  onSelectVessel?: (vessel: ShippedVessel) => void;
}) {
  const { camera, size } = useThree();
  const groupRefs = useRef<Record<string, THREE.Group | null>>({});
  const tmpVec = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const anchors: ProjectedShipAnchor[] = [];

    const cruising = vessels.filter((v) => (v.stage ?? "shipped") === "shipped").slice(0, 7);
    const docked = vessels
      .filter((v) => v.stage === "building" || v.stage === "setting_sail")
      .slice(0, 6);

    cruising.forEach((vessel, index) => {
      const grp = groupRefs.current[vessel.id];
      const laneIdx = index % LANE_Z.length;
      const z = LANE_Z[laneIdx];
      const halfSpan = LANE_HALF_SPAN_X[laneIdx];
      const loopSec = Math.max(24, vessel.speedSeconds || 45);
      const phaseOffset = (index * 0.27 + 0.12) % 1;
      const progress = ((t / loopSec) + phaseOffset) % 1;
      const dir = vessel.direction !== "right-to-left" ? 1 : -1;
      const x = dir * (-halfSpan + progress * (halfSpan * 2));
      const swayZ = z + Math.sin(progress * Math.PI * 2) * 1.4;

      if (grp) {
        grp.position.set(x, 0, swayZ);
        grp.rotation.y = dir === 1 ? Math.PI - 0.12 : 0.12;
      }

      const scale = vessel.type === "galleon" ? 1.15 : vessel.type === "schooner" ? 0.96 : 0.8;
      const mastHeight = 3.1 * scale;

      tmpVec.set(x, mastHeight, swayZ).project(camera);
      const mastX = (tmpVec.x * 0.5 + 0.5) * size.width;
      const mastY = (0.5 - tmpVec.y * 0.5) * size.height;
      const visible =
        tmpVec.z < 1 &&
        mastX >= 48 &&
        mastX <= size.width - 48 &&
        mastY >= 20 &&
        mastY <= size.height - 20;

      tmpVec.set(x, 0.8 * scale, swayZ).project(camera);
      const hullX = (tmpVec.x * 0.5 + 0.5) * size.width;
      const hullY = (0.5 - tmpVec.y * 0.5) * size.height;

      anchors.push({
        id: vessel.id,
        mastX,
        mastY,
        hullX,
        hullY,
        isForeground: laneIdx === 0,
        isDocked: false,
        stage: "shipped",
        visible,
      });
    });

    docked.forEach((vessel, idx) => {
      const grp = groupRefs.current[vessel.id];
      const dockIdx = WEBGL_HARBOR_DOCKS.findIndex((d) =>
        (vessel.harbor || "").toLowerCase().includes(d.harbor.toLowerCase())
      );
      const berth = WEBGL_HARBOR_DOCKS[(dockIdx >= 0 ? dockIdx : idx) % WEBGL_HARBOR_DOCKS.length];
      const x = berth.pos[0] + Math.floor(idx / WEBGL_HARBOR_DOCKS.length) * 3.0;
      const z = berth.pos[1] + (idx % 2 === 0 ? 1.2 : -1.0);

      if (grp) {
        grp.position.set(x, 0, z);
        grp.rotation.y = berth.rot;
      }

      const scale = vessel.type === "galleon" ? 0.95 : vessel.type === "schooner" ? 0.84 : 0.72;
      const topH = vessel.stage === "building" ? 1.1 * scale : 2.8 * scale;

      tmpVec.set(x, topH, z).project(camera);
      const mastX = (tmpVec.x * 0.5 + 0.5) * size.width;
      const mastY = (0.5 - tmpVec.y * 0.5) * size.height;
      const visible =
        tmpVec.z < 1 &&
        mastX >= 36 &&
        mastX <= size.width - 36 &&
        mastY >= 20 &&
        mastY <= size.height - 20;

      tmpVec.set(x, 0.5 * scale, z).project(camera);
      anchors.push({
        id: vessel.id,
        mastX,
        mastY,
        hullX: (tmpVec.x * 0.5 + 0.5) * size.width,
        hullY: (0.5 - tmpVec.y * 0.5) * size.height,
        isForeground: false,
        isDocked: true,
        stage: vessel.stage || "building",
        visible,
      });
    });

    onAnchorsUpdate?.(anchors);

    const islandSpecs: Array<{ id: string; pos: [number, number, number] }> = [
      { id: "island-smogen-cove", pos: [-16, 2.8, -22] },
      { id: "island-landsort-fyr", pos: [18.5, 4.1, -28] },
    ];
    onLandmarksUpdate?.(
      islandSpecs.map((isl) => {
        tmpVec.set(isl.pos[0], isl.pos[1], isl.pos[2]).project(camera);
        const x = (tmpVec.x * 0.5 + 0.5) * size.width;
        const y = (0.5 - tmpVec.y * 0.5) * size.height;
        return {
          id: isl.id,
          x,
          y,
          visible: tmpVec.z < 1 && x >= 24 && x <= size.width - 24 && y >= 20 && y <= size.height - 20,
        };
      })
    );
  });

  return (
    <>
      {vessels.slice(0, 12).map((vessel, index) => {
        const isDocked = vessel.stage === "building" || vessel.stage === "setting_sail";
        const scale = vessel.type === "galleon" ? (isDocked ? 0.95 : 1.15) : vessel.type === "schooner" ? (isDocked ? 0.84 : 0.96) : (isDocked ? 0.72 : 0.8);
        const paintHex = vessel.paintColor ? getPaintOption(vessel.paintColor).hex : undefined;
        return (
          <group
            key={vessel.id}
            ref={(el) => {
              groupRefs.current[vessel.id] = el;
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectVessel?.(vessel);
            }}
          >
            <ShipModel
              position={[0, 0, index * -0.01]}
              scale={scale}
              sailBillow={vessel.stage === "shipped" || !vessel.stage ? 0.85 : 0}
              rotationYOverride={0}
              stage={vessel.stage || "shipped"}
              paintHex={paintHex}
            />
          </group>
        );
      })}
    </>
  );
}

function ArchipelagoIslands({ onSelectHarborIsland }: { onSelectHarborIsland?: (id: string) => void }) {
  return (
    <group>
      {/* West Granite Cove Island with Two Falu-Red Sjöbodar + Timber Pier */}
      <group
        position={[-17, -0.35, -24]}
        rotation={[0, 0.35, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectHarborIsland?.("island-smogen-cove");
        }}
      >
        <mesh scale={[4.8, 1.45, 3.6]}>
          <sphereGeometry args={[1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
          <meshStandardMaterial color="#756b65" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[1.4, 0.52, 2.2]}>
          <boxGeometry args={[1.4, 0.9, 1.6]} />
          <meshStandardMaterial color="#a62e1c" roughness={0.8} />
        </mesh>
        <mesh position={[1.4, 1.15, 2.2]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[1.25, 0.55, 4]} />
          <meshStandardMaterial color="#272b30" roughness={0.9} />
        </mesh>
        <mesh position={[0.2, 0.45, 2.5]}>
          <boxGeometry args={[1.1, 0.8, 1.4]} />
          <meshStandardMaterial color="#a62e1c" roughness={0.8} />
        </mesh>
        <mesh position={[-1.4, 1.5, -0.6]}>
          <coneGeometry args={[0.75, 1.9, 6]} />
          <meshStandardMaterial color="#1d3b27" roughness={0.9} />
        </mesh>
        <mesh position={[0.8, 0.38, 3.6]}>
          <boxGeometry args={[2.4, 0.14, 1.0]} />
          <meshStandardMaterial color="#6b4a2e" roughness={0.9} />
        </mesh>
      </group>

      {/* East Granite Skerry with White Swedish Coastal Lighthouse ("Fyr") */}
      <group
        position={[18.5, -0.35, -28]}
        rotation={[0, -0.3, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectHarborIsland?.("island-landsort-fyr");
        }}
      >
        <mesh scale={[4.0, 1.15, 3.2]}>
          <sphereGeometry args={[1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
          <meshStandardMaterial color="#6d645e" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0, 1.6, 0]}>
          <cylinderGeometry args={[0.42, 0.58, 2.4, 12]} />
          <meshStandardMaterial color="#f5f3ed" roughness={0.7} />
        </mesh>
        <mesh position={[0, 2.35, 0]}>
          <cylinderGeometry args={[0.44, 0.46, 0.55, 12]} />
          <meshStandardMaterial color="#b2351a" roughness={0.7} />
        </mesh>
        <mesh position={[0, 2.9, 0]}>
          <cylinderGeometry args={[0.32, 0.32, 0.42, 10]} />
          <meshStandardMaterial color="#ffcf70" emissive="#ffb347" emissiveIntensity={2.2} />
        </mesh>
        <mesh position={[0, 3.25, 0]}>
          <coneGeometry args={[0.42, 0.45, 10]} />
          <meshStandardMaterial color="#276e60" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

export function WebglHarborFallback({
  vessels,
  weatherPreset = "golden",
  onAnchorsUpdate,
  onLandmarksUpdate,
  onSelectVessel,
  onSelectHarborIsland,
}: WebglHarborFallbackProps) {
  return (
    <div className="relative h-full w-full bg-gradient-to-b from-[#172838] via-[#1c2b3a] to-[#0f2331]">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 5.2, 16], fov: 44, near: 0.5, far: 250 }}
        gl={{ antialias: true, alpha: true }}
      >
        <fogExp2 attach="fog" args={["#12202d", 0.014]} />
        <hemisphereLight args={["#4f6d8a", "#0f2331", 0.95]} />
        <directionalLight position={[-25, 8, -30]} intensity={2.6} color="#ffaa66" />
        <directionalLight position={[12, 10, 14]} intensity={0.75} color="#7dd3fc" />

        <NocturnalOceanSurface weatherPreset={weatherPreset} />
        <ArchipelagoIslands onSelectHarborIsland={onSelectHarborIsland} />
        <SailingWebglFleet
          vessels={vessels}
          onAnchorsUpdate={onAnchorsUpdate}
          onLandmarksUpdate={onLandmarksUpdate}
          onSelectVessel={onSelectVessel}
        />
      </Canvas>
    </div>
  );
}
