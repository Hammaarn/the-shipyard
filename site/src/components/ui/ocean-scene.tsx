/* eslint-disable react-hooks/immutability, react-hooks/refs */
"use client";

import { useRef, useMemo, useEffect, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EffectComposer, Bloom, Vignette, DepthOfField, Noise, ChromaticAberration } from "@react-three/postprocessing";
import { SoftShadows } from "@react-three/drei";
import { ShipModel } from "./ship-model";
import { IslandModel } from "./island-model";

// ─────────────────────────────────────────────
// Wave function — shared between ocean and ship
//
// scrollIntensity (0–1): multiplier that grows wave amplitude and chop
// as the user scrolls deeper. Phase 1 is calm arrival; Phase 4 is
// a harbor in full motion.
//
// Returns the Y displacement at world position (x, z) at time t.
// Three wave trains summed: swell + chop + cross-swell
// ─────────────────────────────────────────────
export function waveY(
  x: number,
  z: number,
  t: number,
  scrollIntensity = 0
): number {
  // scrollIntensity drives amplitude up (calm → active harbor)
  const intensityMul = 1.0 + scrollIntensity * 1.5;
  const chopMul = 1.0 + scrollIntensity * 2.5; // chop grows faster than swell
  
  // slightly faster time for more liveliness
  const tMod = t * 1.25;

  // Swell — long period, low amplitude, travels along Z
  const swell =
    (0.18 * intensityMul) * Math.sin(0.35 * z + 0.45 * tMod) +
    (0.12 * intensityMul) * Math.sin(0.22 * z + 0.28 * x + 0.38 * tMod);

  // Chop — shorter period, diagonal direction
  const chop =
    (0.07 * chopMul) * Math.sin(0.9 * x + 0.7 * z + 1.2 * tMod) +
    (0.05 * chopMul) * Math.sin(1.1 * x - 0.8 * z + 0.95 * tMod);

  // Cross-swell — low frequency, opposing direction for depth
  const cross =
    (0.09 * intensityMul) * Math.sin(0.28 * x - 0.18 * z + 0.3 * tMod);

  return swell + chop + cross;
}

// Smooth easing for scroll-driven transitions
function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

// Map a value from one range to another, clamped to 0–1
function invLerp(value: number, min: number, max: number): number {
  return clamp01((value - min) / (max - min));
}

// ─────────────────────────────────────────────
// Ocean surface — PlaneGeometry with CPU vertex displacement
// + ShaderMaterial with depth gradient, Fresnel rim, and sun specular.
// Resolution 96×96: fine enough for wave structure, within frame budget.
//
// The Fresnel effect is what makes water look like water:
// shallow angles → see the surface color; grazing angles → see sky reflection.
// Depth gradient: near-camera is bright turquoise, far is deep ocean blue.
// Sun specular: approximated dot product, no texture needed.
// ─────────────────────────────────────────────

const oceanVertexShader = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vViewDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const oceanFragmentShader = /* glsl */ `
  uniform float uScrollIntensity;
  uniform vec3 uSunDir;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;

  void main() {
    // Compute face normal from screen-space derivatives of world position
    vec3 normal = normalize(cross(dFdx(vWorldPos), dFdy(vWorldPos)));

    // Depth-based color: shallow bright turquoise → deep dark blue
    float depthFactor = clamp(-vWorldPos.z / 60.0, 0.0, 1.0);
    vec3 shallowColor = vec3(0.055, 0.647, 0.913); // #0EA5E9
    vec3 deepColor = vec3(0.012, 0.216, 0.396);     // #033564
    vec3 baseColor = mix(shallowColor, deepColor, depthFactor);

    // Fresnel — grazing angles catch sky reflection
    float fresnel = pow(1.0 - max(dot(normal, vViewDir), 0.0), 3.0);
    vec3 fresnelColor = vec3(0.85, 0.94, 0.98); // cold white sky rim
    vec3 color = mix(baseColor, fresnelColor, fresnel * 0.35);

    // Sun specular highlight on wave crests
    vec3 reflected = reflect(-uSunDir, normal);
    float spec = pow(max(dot(reflected, vViewDir), 0.0), 64.0);
    color += vec3(0.9, 0.88, 0.78) * spec * 0.4;

    // Slight opacity boost with scroll activity
    float alpha = 0.78 + uScrollIntensity * 0.12;
    gl_FragColor = vec4(color, alpha);
  }
`;

interface OceanGridProps {
  reduced: boolean;
  scrollIntensity: number;
}

function OceanGrid({ reduced, scrollIntensity }: OceanGridProps) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const scrollIntensityRef = useRef(scrollIntensity);
  scrollIntensityRef.current = scrollIntensity;
  const uniformsRef = useRef({
    uScrollIntensity: { value: 0 },
    uSunDir: { value: new THREE.Vector3(12, 18, 8).normalize() },
  });

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(100, 100, 96, 96);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  useFrame(({ clock }) => {
    if (reduced) return;
    const t = clock.getElapsedTime();
    const si = scrollIntensityRef.current;
    const positions = geometry.attributes.position as THREE.BufferAttribute;

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const z = positions.getZ(i);
      positions.setY(i, waveY(x, z, t, si));
    }
    positions.needsUpdate = true;

    // Update shader uniforms
    uniformsRef.current.uScrollIntensity.value = si;
  });

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <shaderMaterial
        uniforms={uniformsRef.current}
        vertexShader={oceanVertexShader}
        fragmentShader={oceanFragmentShader}
        transparent
        depthWrite={false}
        extensions={{ derivatives: true } as never}
      />
    </mesh>
  );
}

// Deep ocean layer removed — the ShaderMaterial depth gradient
// handles the shallow→deep color transition in a single pass.

// ─────────────────────────────────────────────
// Camera controller — dock POV
//
// You are standing on the dock, looking out at the harbor.
// Eye level: Y ≈ 1.6 (human standing on dock planks).
// Looking out across the water, slightly down toward the horizon.
//
// Scroll arc:
//   Phase 1 (0–0.3):  slow pan right, harbor widens into view
//   Phase 2 (0.3–0.6): camera tracks toward arriving ship
//   Phase 3 (0.6–1.0): sweep left, watch the launching ship depart
//
// Mouse parallax: breathing motion — you're alive on this dock.
// ─────────────────────────────────────────────
interface CameraControllerProps {
  scrollProgress: number;
  reduced: boolean;
}

function CameraController({ scrollProgress, reduced }: CameraControllerProps) {
  const { camera } = useThree();
  const mouseRef = useRef({ x: 0, y: 0 });
  // Start position: standing on dock, looking out at harbor
  const targetPos = useRef(new THREE.Vector3(2, 1.8, 8));
  const currentPos = useRef(new THREE.Vector3(2, 1.8, 8));
  const scrollRef = useRef(scrollProgress);
  scrollRef.current = scrollProgress;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handler = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", handler, { passive: true });
    return () => window.removeEventListener("mousemove", handler);
  }, []);

  useFrame(({ clock }, delta) => {
    if (reduced) return;

    const sp = scrollRef.current;

    // Scroll phases
    const p1 = smoothstep(invLerp(sp, 0, 0.3));
    const p2 = smoothstep(invLerp(sp, 0.3, 0.6));
    const p3 = smoothstep(invLerp(sp, 0.6, 1.0));

    // Dock-side eye-level position
    // X: pan gently right in p1, then track the arriving ship (right), then sweep left for departure
    const baseX = 2.0 + p1 * 1.5 + p2 * 1.5 - p3 * 6.0;
    
    // Y: eye level. Subtle rise and fall — surveying the harbor. Add organic breathing.
    const time = clock.getElapsedTime();
    const breathingY = Math.sin(time * 0.8) * 0.05;
    const baseY = 1.8 + p1 * 0.15 - p2 * 0.1 + breathingY;
    // Z: step slightly forward toward the water's edge as activity picks up
    const baseZ = 8.0 - p1 * 0.5 - p2 * 0.8 + p3 * 0.5;

    const mx = mouseRef.current.x;
    const my = mouseRef.current.y;

    targetPos.current.set(
      baseX + mx * 0.8,
      baseY + my * 0.3,
      baseZ
    );

    const lerpSpeed = 1 - Math.pow(0.015, delta);
    currentPos.current.lerp(targetPos.current, lerpSpeed);

    camera.position.copy(currentPos.current);

    // Look target: out across the harbor, slightly below eye level
    // Tracks toward the arriving ship territory during p2, left toward open sea in p3
    const lookX = 0 + p2 * 3.0 - p3 * 5.0;
    camera.lookAt(lookX, 0.2, -18);
  });

  return null;
}

// ─────────────────────────────────────────────
// Dock structure — wooden pier in the foreground.
// This is the ground you're standing on. Always visible.
// Simple box geometry: planks and pilings.
// One material each = minimal draw calls.
// ─────────────────────────────────────────────
function DockStructure() {
  const DOCK_COLOR = "#8B7355";   // weathered Swedish pine
  const PILING_COLOR = "#6B5840"; // darker, waterlogged

  const plankGeo = useMemo(() => new THREE.BoxGeometry(14, 0.14, 2.0), []);
  const crossBeamGeo = useMemo(() => new THREE.BoxGeometry(14, 0.1, 0.22), []);
  const pilingGeo = useMemo(() => new THREE.CylinderGeometry(0.22, 0.28, 3.2, 6), []);
  const mooringPostGeo = useMemo(() => new THREE.CylinderGeometry(0.09, 0.11, 0.9, 5), []);
  const cleatGeo = useMemo(() => new THREE.BoxGeometry(0.28, 0.1, 0.08), []);

  const dockMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: DOCK_COLOR, roughness: 0.92, metalness: 0 }),
    []
  );
  const pilingMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: PILING_COLOR, roughness: 0.95, metalness: 0 }),
    []
  );

  return (
    // Dock runs left-right across the front of frame
    // Y positioned so planks sit just above the waterline
    <group position={[2, 0.28, 7.2]}>
      {/* Main plank deck */}
      <mesh geometry={plankGeo} material={dockMat} castShadow receiveShadow />

      {/* Plank lines — visual separation of planks via inset cross-beams */}
      {[-2.5, -0.8, 0.9, 2.6].map((pz) => (
        <mesh
          key={pz}
          geometry={crossBeamGeo}
          material={pilingMat}
          position={[0, 0.08, pz * 0.18]}
          castShadow
          receiveShadow
        />
      ))}

      {/* Pilings — 5 along the water-facing edge, going down into the sea */}
      {[-5.5, -2.8, 0, 2.8, 5.5].map((px) => (
        <mesh
          key={px}
          geometry={pilingGeo}
          material={pilingMat}
          position={[px, -1.6, 0.92]}
          castShadow
          receiveShadow
        />
      ))}

      {/* Mooring posts on the dock face — where ships tie up */}
      {[-4, -1.5, 1.5, 4].map((px) => (
        <mesh
          key={px}
          geometry={mooringPostGeo}
          material={dockMat}
          position={[px, 0.52, 0.65]}
          castShadow
          receiveShadow
        />
      ))}

      {/* Cleats on mooring posts */}
      {[-4, 1.5].map((px) => (
        <mesh
          key={px}
          geometry={cleatGeo}
          material={pilingMat}
          position={[px, 0.98, 0.65]}
          rotation={[0, 0.3, 0]}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
}

// ─────────────────────────────────────────────
// Moored ships — already at dock, gently bobbing.
// These are the "active projects being worked on."
// Static heading, low billow — they're docked, not sailing.
// ─────────────────────────────────────────────
interface MooredShipProps {
  position: [number, number, number];
  scale: number;
  rotY: number;
  reduced: boolean;
}

function MooredShip({ position, scale, rotY, reduced }: MooredShipProps) {
  return (
    <ShipModel
      position={position}
      scale={scale}
      reduced={reduced}
      rotationYOverride={rotY}
      sailBillow={0.1}
    />
  );
}

// ─────────────────────────────────────────────
// Incoming ship — sails in from the right on scroll phase 2.
// A new job request arriving at the marketplace.
// Physics-style damping: velocity → deceleration → dock.
// ─────────────────────────────────────────────
interface IncomingShipProps {
  scrollProgress: number;
  reduced: boolean;
}

function IncomingShip({ scrollProgress, reduced }: IncomingShipProps) {
  const phase2 = smoothstep(invLerp(scrollProgress, 0.20, 0.55));
  const phase3 = smoothstep(invLerp(scrollProgress, 0.55, 0.80));

  // Sails in from far right horizon, decelerates to dock position
  const approachX = 32 - phase2 * 20;  // 32 → 12 during phase 2
  const dockX = approachX - phase3 * 6; // 12 → 6 during phase 3

  // Small vertical bump when hitting dock
  const bumpY = phase3 > 0.85 ? Math.sin((phase3 - 0.85) / 0.15 * Math.PI) * 0.1 : 0;

  // Heading shifts as it aligns to dock
  const rotY = -0.3 - phase2 * 0.35 - phase3 * 0.2;

  const opacity = phase2;
  if (opacity < 0.05) return null;

  const pos: [number, number, number] = [dockX, bumpY, -6];

  return (
    <ShipModel
      position={pos}
      scale={0.6}
      reduced={reduced}
      rotationYOverride={rotY}
      opacityOverride={opacity}
      sailBillow={phase2 * 0.5} // sails furl as it slows to dock
    />
  );
}

// ─────────────────────────────────────────────
// Launching ship — departs in phase 3/4.
// A completed project shipping. Sails fill as it catches open-harbor wind.
// ─────────────────────────────────────────────
interface LaunchingShipProps {
  scrollProgress: number;
  reduced: boolean;
}

function LaunchingShip({ scrollProgress, reduced }: LaunchingShipProps) {
  const phase4 = smoothstep(invLerp(scrollProgress, 0.70, 1.0));
  if (phase4 < 0.05) return null;

  // Departs from dock left, sails toward open horizon (camera-left, away)
  const launchX = -10 - phase4 * 12;
  const launchZ = -10 + phase4 * 3;
  const rotY = Math.PI * 0.85 + phase4 * 0.25;

  const pos: [number, number, number] = [launchX, 0, launchZ];

  return (
    <ShipModel
      position={pos}
      scale={0.55}
      reduced={reduced}
      rotationYOverride={rotY}
      opacityOverride={Math.min(1, phase4 * 3)}
      sailBillow={phase4} // sails fill as it picks up wind
    />
  );
}

// ─────────────────────────────────────────────
// Chase Scene — Pirate action in the background horizon
// Continuous loop: merchant ship flees, pirate ship pursues.
// ─────────────────────────────────────────────
function ChaseScene({ reduced }: { reduced: boolean }) {
  const merchantRef = useRef<THREE.Group>(null!);
  const pirateRef = useRef<THREE.Group>(null!);
  const cannonLightRef = useRef<THREE.PointLight>(null!);

  useFrame(({ clock }) => {
    if (reduced) return;
    const t = clock.getElapsedTime();

    // Continuous loop over 45 seconds
    const loopTime = 45;
    const progress = (t % loopTime) / loopTime;

    // Path: large sweep across the background
    // X goes from right to left: 80 to -80
    const xBase = 80 - progress * 160;
    // Z is far back: -35 to -45, giving it a slight curve
    const zBase = -40 + Math.sin(progress * Math.PI) * 10;

    // Direction (heading) calculation
    const dx = -160; 
    const dz = Math.cos(progress * Math.PI) * 10 * Math.PI;
    const rotY = Math.atan2(dx, dz); // Heading angle

    // Merchant leads
    if (merchantRef.current) {
      merchantRef.current.position.set(xBase - 5, 0, zBase - 1);
      merchantRef.current.rotation.y = rotY;
    }

    // Pirate follows closely behind
    if (pirateRef.current) {
      pirateRef.current.position.set(xBase + 4, 0, zBase + 2);
      pirateRef.current.rotation.y = rotY;
    }

    // Cannon flashes on Pirate ship
    // Intermittent flashes every few seconds
    if (cannonLightRef.current) {
      const flash = Math.sin(t * 12) > 0.98 && Math.sin(t * 3) > 0.5;
      cannonLightRef.current.intensity = flash ? 8 : 0;
    }
  });

  return (
    <>
      <group ref={merchantRef}>
        <ShipModel
          position={[0, 0, 0]}
          scale={0.35}
          reduced={reduced}
          sailBillow={1.0} // Fleeing, sails full
          rotationYOverride={0} // Parent group handles rotation
        />
      </group>
      <group ref={pirateRef}>
        <ShipModel
          position={[0, 0, 0]}
          scale={0.4}
          reduced={reduced}
          sailBillow={1.0} // Pursuing aggressively
          variant="pirate"
          rotationYOverride={0}
        />
        {/* Cannon flash light */}
        <pointLight
          ref={cannonLightRef}
          position={[-0.5, 0.4, 0]} // Port side
          color="#FF9900"
          distance={20}
          decay={2}
          intensity={0}
        />
      </group>
    </>
  );
}

// ─────────────────────────────────────────────
// Background ambient ships crossing the horizon
// ─────────────────────────────────────────────
function BackgroundShip({ speed, offsetZ, direction, reduced, scale = 0.25, variant = "default" }: { speed: number, offsetZ: number, direction: 1 | -1, reduced: boolean, scale?: number, variant?: "default" | "pirate" }) {
  const shipRef = useRef<THREE.Group>(null!);
  
  useFrame(({ clock }) => {
    if (reduced) return;
    const t = clock.getElapsedTime();
    const loopTime = 60 / speed;
    const progress = (t % loopTime) / loopTime;
    
    // sweeping across the background
    const xBase = direction === 1 ? -60 + progress * 120 : 60 - progress * 120;
    
    if (shipRef.current) {
      shipRef.current.position.set(xBase, 0, offsetZ);
      shipRef.current.rotation.y = direction === 1 ? Math.PI / 2 : -Math.PI / 2;
    }
  });

  return (
    <group ref={shipRef}>
      <ShipModel
        position={[0, 0, 0]}
        scale={scale}
        reduced={reduced}
        sailBillow={0.8} 
        rotationYOverride={0}
        variant={variant as "default" | "pirate"}
      />
    </group>
  );
}

// ─────────────────────────────────────────────
// Main scene
// ─────────────────────────────────────────────
export function OceanScene({
  reduced = false,
  scrollRef,
}: {
  reduced?: boolean;
  scrollRef?: React.RefObject<number>;
}) {
  const scrollProgress = scrollRef?.current ?? 0;
  const scrollIntensity = smoothstep(clamp01(scrollProgress));

  return (
    <>
      {/* Realistic soft shadow falloff */}
      <SoftShadows size={15} samples={10} focus={0.5} />

      {/*
        Fog: harbor haze. Near edge shifts with scroll — activity
        pushes the mist back, revealing more of the harbor.
        Horizon stays soft — this is Swedish coastal morning light.
      */}
      <fogExp2 attach="fog" args={["#C8E6F5", 0.012 + scrollIntensity * 0.006]} />

      {/*
        HemisphereLight: sky (cool blue) above, water reflection (warm) below.
        Northern European sunny morning — bright, directional, not harsh.
      */}
      <hemisphereLight args={["#87CEEB", "#B8E0F7", 0.8]} />

      {/*
        Sun: upper-right, warm golden morning angle.
        Higher intensity + lower hemisphere = readable shadow contrast on low-poly geometry.
      */}
      <directionalLight 
        position={[12, 18, 8]} 
        intensity={2.4} 
        color="#FFF5E0" 
        castShadow 
        shadow-mapSize={[1024, 1024]} 
        shadow-camera-far={50} 
        shadow-camera-left={-20} 
        shadow-camera-right={20} 
        shadow-camera-top={20} 
        shadow-camera-bottom={-20} 
      />

      {/* Soft fill from left — softens the dock geometry shadows */}
      <directionalLight position={[-8, 6, 4]} intensity={0.5} color="#C8E8F7" />

      {/* Dock warmth — local point light creates spatial depth in foreground */}
      <pointLight position={[2, 2.5, 6]} intensity={0.8} color="#FFD580" distance={18} decay={2} castShadow />

      {/* ── Camera: dock POV ── */}
      <CameraController scrollProgress={scrollProgress} reduced={reduced} />

      {/* ── Ocean: single surface with depth-gradient + Fresnel shader ── */}
      <OceanGrid reduced={reduced} scrollIntensity={scrollIntensity} />

      {/*
        Dock — the ground you're standing on.
        Always visible from scroll = 0. This is the viewer's anchor.
        No fade-in: you ARE here, from the start.
      */}
      <DockStructure />

      {/*
        Moored ships — already in harbor, being worked on.
        Two ships at dock: different scales for depth perception.
        Close ship (right): bigger, more detailed read.
        Far ship (left): smaller, confirms depth, reads as "active harbor."
      */}
      <MooredShip
        position={[8, 0, -4]}
        scale={0.75}
        rotY={-0.5}
        reduced={reduced}
      />
      <MooredShip
        position={[-5, 0, -8]}
        scale={0.55}
        rotY={0.4}
        reduced={reduced}
      />

      {/*
        Mid-distance ship — already in harbor, moored further out.
        Creates a third depth plane between dock and horizon.
      */}
      <MooredShip
        position={[1, 0, -15]}
        scale={0.45}
        rotY={-0.2}
        reduced={reduced}
      />

      {/*
        Incoming ship — sails in from starboard (right) during phase 2.
        A new job arriving at the marketplace.
      */}
      <IncomingShip scrollProgress={scrollProgress} reduced={reduced} />

      {/*
        Launching ship — departs in phase 4.
        A completed project shipping. Sails fill with wind as it goes.
      */}
      <LaunchingShip scrollProgress={scrollProgress} reduced={reduced} />

      {/*
        Chase Scene — Pirate scanner chasing a merchant vessel.
        Continuous background animation.
      */}
      <ChaseScene reduced={reduced} />

      {/*
        Skärgård islands — geological anchors in the background.
        Different distances build the depth of the harbor approach channel.
        Static geometry — zero per-frame cost.
      */}
      <IslandModel position={[-18, -0.3, -32]} scale={1.3} />
      <IslandModel position={[22, -0.2, -44]} scale={0.9} variant="low" />
      <IslandModel position={[-7, -0.4, -38]} scale={1.0} variant="rocky" />
      <IslandModel position={[12, -0.2, -50]} scale={0.7} variant="low" />
      
      {/* Additional islands for a denser archipelago */}
      <IslandModel position={[-25, -0.2, -55]} scale={1.1} variant="rocky" />
      <IslandModel position={[30, -0.4, -35]} scale={1.2} />
      <IslandModel position={[-15, -0.2, -60]} scale={0.8} variant="low" />
      <IslandModel position={[5, -0.3, -65]} scale={1.4} variant="rocky" />
      <IslandModel position={[28, -0.2, -62]} scale={0.9} />
      <IslandModel position={[-35, -0.1, -48]} scale={0.8} variant="low" />

      {/* Additional ambient ships for liveliness */}
      <BackgroundShip speed={0.4} offsetZ={-30} direction={1} reduced={reduced} scale={0.3} />
      <BackgroundShip speed={0.6} offsetZ={-42} direction={-1} reduced={reduced} scale={0.2} variant="pirate" />
      <BackgroundShip speed={0.3} offsetZ={-55} direction={1} reduced={reduced} scale={0.25} />

      {/* ── Cinematic Post-Processing Pipeline ── */}
      {!reduced && (
        <EffectComposer enableNormalPass={false} multisampling={0}>
          <DepthOfField focusDistance={0.015} focalLength={0.05} bokehScale={3} />
          <Bloom
            luminanceThreshold={1.0}
            luminanceSmoothing={0.9}
            intensity={1.5}
            mipmapBlur
          />
          <Noise opacity={0.035} premultiply />
          <ChromaticAberration offset={new THREE.Vector2(0.0015, 0.0015)} />
          <Vignette
            eskil={false}
            offset={0.15}
            darkness={1.2}
          />
        </EffectComposer>
      )}
    </>
  );
}
