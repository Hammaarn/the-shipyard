"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { ShipModel } from "@/components/ui/ship-model";
import type { ShippedVessel } from "@/types/member";
import type { ProjectedShipAnchor } from "./fft-ocean-scene";

interface WebglHarborFallbackProps {
  vessels: readonly ShippedVessel[];
  onAnchorsUpdate?: (anchors: ProjectedShipAnchor[]) => void;
  onSelectVessel?: (vessel: ShippedVessel) => void;
}

const LANE_Z = [-8, -18, -28, -38] as const;
const LANE_HALF_SPAN_X = [18, 22, 26, 30] as const;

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
    vec3 deep = vec3(0.012, 0.032, 0.068);
    vec3 shallow = vec3(0.028, 0.135, 0.175);
    vec3 baseColor = mix(shallow, deep, depthFactor);

    float fresnel = pow(1.0 - max(dot(normal, vViewDir), 0.0), 4.0);
    vec3 skyGlow = vec3(0.55, 0.24, 0.12);
    vec3 color = mix(baseColor, skyGlow, fresnel * 0.55);

    vec3 reflected = reflect(-uSunDir, normal);
    float spec = pow(max(dot(reflected, vViewDir), 0.0), 96.0);
    color += vec3(1.1, 0.65, 0.32) * spec * 1.4;

    float dist = length(cameraPosition - vWorldPos);
    float fog = smoothstep(35.0, 95.0, dist);
    color = mix(color, vec3(0.05, 0.06, 0.11), fog);

    gl_FragColor = vec4(color, 1.0);
  }
`;

function NocturnalOceanSurface() {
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
      matRef.current.uniforms.uTime.value = clock.getElapsedTime();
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
  onSelectVessel,
}: {
  vessels: readonly ShippedVessel[];
  onAnchorsUpdate?: (anchors: ProjectedShipAnchor[]) => void;
  onSelectVessel?: (vessel: ShippedVessel) => void;
}) {
  const { camera, size } = useThree();
  const groupRefs = useRef<Record<string, THREE.Group | null>>({});
  const tmpVec = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const anchors: ProjectedShipAnchor[] = [];

    vessels.slice(0, 8).forEach((vessel, index) => {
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
        // ShipModel bow points toward -X at rotationY = 0; rotate accordingly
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
        visible,
      });
    });

    onAnchorsUpdate?.(anchors);
  });

  return (
    <>
      {vessels.slice(0, 8).map((vessel, index) => {
        const scale = vessel.type === "galleon" ? 1.15 : vessel.type === "schooner" ? 0.96 : 0.8;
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
              sailBillow={0.85}
              rotationYOverride={0}
            />
          </group>
        );
      })}
    </>
  );
}

export function WebglHarborFallback({
  vessels,
  onAnchorsUpdate,
  onSelectVessel,
}: WebglHarborFallbackProps) {
  return (
    <div className="relative h-full w-full bg-gradient-to-b from-[#060b18] via-[#131728] to-[#050912]">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 5.2, 16], fov: 44, near: 0.5, far: 250 }}
        gl={{ antialias: true, alpha: true }}
      >
        <fogExp2 attach="fog" args={["#0a0f1d", 0.014]} />
        <hemisphereLight args={["#3b4e70", "#0b1929", 0.85]} />
        <directionalLight position={[-25, 8, -30]} intensity={2.6} color="#ffaa66" />
        <directionalLight position={[12, 10, 14]} intensity={0.75} color="#7dd3fc" />

        <NocturnalOceanSurface />
        <SailingWebglFleet
          vessels={vessels}
          onAnchorsUpdate={onAnchorsUpdate}
          onSelectVessel={onSelectVessel}
        />
      </Canvas>
    </div>
  );
}
