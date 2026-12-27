"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { waveY } from "./ocean-scene";

// ─────────────────────────────────────────────
// Low-poly three-masted sailing vessel
// Built entirely from Three.js primitives — no GLTF, no external assets.
//
// Geometry anatomy:
//   Hull   — tapered custom BufferGeometry + keel
//   Masts  — 3× CylinderGeometry (tall, thin)
//   Yards  — 3× CylinderGeometry (horizontal crossbeams)
//   Sails  — PlaneGeometry with billow taper (animated per-frame)
//   Flag   — tiny PlaneGeometry, gold, flutters
//
// The ship samples waveY() at its own (x, z) each frame and rides the surface.
// A gentle roll/pitch is derived from the wave gradient for realistic movement.
//
// Props:
//   rotationYOverride — scroll-driven heading; the ship knows where it's going
//   opacityOverride   — 0–1 fade for incoming/launching ships
//   sailBillow        — 0–1 how full the sails are (more = more wind = more travel)
// ─────────────────────────────────────────────

interface ShipModelProps {
  position: [number, number, number];
  scale?: number;
  reduced?: boolean;
  /** If provided, overrides the default -0.6 rotation around Y */
  rotationYOverride?: number;
  /** 0–1 opacity, for arrival/departure ships fading in/out */
  opacityOverride?: number;
  /** 0–1 sail fullness — 0 is furled tight, 1 is wind-full */
  sailBillow?: number;
  /** "default" for merchant, "pirate" for adversarial scanners */
  variant?: "default" | "pirate";
  /** Build evolution stage */
  stage?: "building" | "setting_sail" | "shipped";
  /** Optional custom hull paint hex (applied in stage 2 & 3) */
  paintHex?: string;
}

// Warm wood brown for hull — age-of-sail feel
const HULL_COLOR = "#7C4A1E";
// Sail off-white / sun-bleached canvas
const SAIL_COLOR = "#F5EDD8";
// Maritime gold for flag and trim
const GOLD_COLOR = "#C8952E";
// Mast & rigging dark wood
const MAST_COLOR = "#5A3510";

// Pirate aesthetic
const PIRATE_HULL = "#2A1F1A";
const PIRATE_SAIL = "#18181A";
const PIRATE_FLAG = "#8B0000";
const PIRATE_MAST = "#1A1510";

export function ShipModel({
  position,
  scale = 1,
  reduced = false,
  rotationYOverride,
  opacityOverride,
  sailBillow = 0,
  variant = "default",
  stage = "shipped",
  paintHex,
}: ShipModelProps) {
  const groupRef = useRef<THREE.Group>(null!);
  const mainSailRef = useRef<THREE.Mesh>(null!);
  const foreSailRef = useRef<THREE.Mesh>(null!);
  const mizzenSailRef = useRef<THREE.Mesh>(null!);
  const flagRef = useRef<THREE.Mesh>(null!);

  // ── Hull geometry — custom BufferGeometry for tapered ship hull ──
  const hullGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const halfW = 0.55;
    const bowW = 0.15;
    const sternW = 0.4;
    const draft = 0.35;
    const freeboard = 0.28;

    const vertices = new Float32Array([
      -2,  freeboard,  bowW,
      -2,  freeboard, -bowW,
      -2, -draft,      0,
       0,  freeboard,  halfW,
       0,  freeboard, -halfW,
       0, -draft,      0,
       2,  freeboard,  sternW,
       2,  freeboard, -sternW,
       2, -draft,      0,
    ]);

    const indices = new Uint16Array([
      0, 3, 2,   2, 3, 5,
      3, 6, 5,   5, 6, 8,
      1, 2, 4,   2, 5, 4,
      4, 5, 7,   5, 8, 7,
      0, 1, 3,   1, 4, 3,
      3, 4, 6,   4, 7, 6,
      0, 2, 1,
      6, 7, 8,
    ]);

    geo.setIndex(new THREE.BufferAttribute(indices, 1));
    geo.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
    geo.computeVertexNormals();

    // Bake waterline darkening as vertex colors — dark at keel, lighter at freeboard.
    // Zero per-frame cost. Gives hull depth and wet-bottom suggestion.
    const colors = new Float32Array(9 * 3);
    for (let i = 0; i < 9; i++) {
      const y = vertices[i * 3 + 1]; // Y component
      const t = (y + 0.35) / (0.35 + 0.28); // normalize: -draft to +freeboard → 0..1
      colors[i * 3 + 0] = 0.38 + t * 0.15;
      colors[i * 3 + 1] = 0.22 + t * 0.07;
      colors[i * 3 + 2] = 0.08 + t * 0.04;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    return geo;
  }, []);

  // ── Mast geometry ──
  const mastGeo = useMemo(
    () => new THREE.CylinderGeometry(0.03, 0.045, 2.8, 5),
    []
  );
  const foreMastGeo = useMemo(
    () => new THREE.CylinderGeometry(0.025, 0.04, 2.2, 5),
    []
  );
  const mizzenMastGeo = useMemo(
    () => new THREE.CylinderGeometry(0.025, 0.035, 1.8, 5),
    []
  );

  // ── Yard (horizontal spar) geometry ──
  const yardGeo = useMemo(
    () => new THREE.CylinderGeometry(0.018, 0.018, 1.6, 4),
    []
  );
  const foreYardGeo = useMemo(
    () => new THREE.CylinderGeometry(0.015, 0.015, 1.2, 4),
    []
  );

  // ── Sail geometry — PlaneGeometry with billow taper ──
  // The taper is baked in; the billow is expressed via rotation
  const mainSailGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1.5, 2.0, 2, 4);
    const positions = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < positions.count; i++) {
      const y = positions.getY(i);
      const normalizedY = (y + 1.0) / 2.0;
      const taper = 1.0 - normalizedY * 0.35;
      positions.setX(i, positions.getX(i) * taper);
    }
    positions.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, []);

  const foreSailGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1.1, 1.6, 2, 4);
    const positions = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < positions.count; i++) {
      const y = positions.getY(i);
      const normalizedY = (y + 0.8) / 1.6;
      const taper = 1.0 - normalizedY * 0.38;
      positions.setX(i, positions.getX(i) * taper);
    }
    positions.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, []);

  const mizzenSailGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(0.9, 1.4, 2, 4);
    const positions = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < positions.count; i++) {
      const y = positions.getY(i);
      const normalizedY = (y + 0.7) / 1.4;
      const taper = 1.0 - normalizedY * 0.4;
      positions.setX(i, positions.getX(i) * taper);
    }
    positions.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, []);

  const flagGeo = useMemo(() => new THREE.PlaneGeometry(0.22, 0.13), []);

  // ── Materials ──
  const transparent = opacityOverride !== undefined && opacityOverride < 0.99;
  const isPirate = variant === "pirate";

  const isPainted = stage !== "building";
  const hullMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: isPirate
          ? PIRATE_HULL
          : isPainted && paintHex
          ? paintHex
          : HULL_COLOR,
        roughness: isPainted && paintHex ? 0.58 : 0.85,
        metalness: 0.0,
        vertexColors: !isPainted || !paintHex,
        transparent,
        opacity: opacityOverride ?? 1,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [opacityOverride, isPirate, isPainted, paintHex]
  );
  const sailMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: isPirate ? PIRATE_SAIL : SAIL_COLOR,
        roughness: 0.9,
        metalness: 0.0,
        side: THREE.DoubleSide,
        transparent,
        opacity: opacityOverride ?? 1,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [opacityOverride, isPirate]
  );
  const mastMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: isPirate ? PIRATE_MAST : MAST_COLOR,
        roughness: 0.8,
        metalness: 0.0,
        transparent,
        opacity: opacityOverride ?? 1,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [opacityOverride, isPirate]
  );
  const flagMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: isPirate ? PIRATE_FLAG : GOLD_COLOR,
        roughness: 0.5,
        metalness: 0.3,
        side: THREE.DoubleSide,
        transparent,
        opacity: opacityOverride ?? 1,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [opacityOverride]
  );

  // ── Wave riding: sample waveY at ship's world position each frame ──
  // + sail billow animation: sails breathe with the wind
  // + flag flutter: small rotation oscillation on the flag
  useFrame(({ clock }) => {
    if (!groupRef.current) return;

    const t = clock.getElapsedTime();
    const [wx, , wz] = position;

    if (!reduced) {
      // Sample wave height at ship center and slightly forward/left for gradient
      const h0 = waveY(wx, wz, t);
      const hFwd = waveY(wx, wz - 0.5, t);
      const hPort = waveY(wx - 0.5, wz, t);

      groupRef.current.position.y = h0;
      groupRef.current.rotation.x = (hFwd - h0) * 0.25;
      groupRef.current.rotation.z = (hPort - h0) * 0.18;

      // Sail billow: gentle oscillation + extra push from sailBillow prop
      // Each sail has slightly different phase so they don't move in lockstep
      const billowBase = sailBillow * 0.18 + 0.08;
      const windOsc = Math.sin(t * 0.8) * 0.025 + Math.sin(t * 1.35 + 0.7) * 0.012;

      if (mainSailRef.current) {
        mainSailRef.current.rotation.y = billowBase + windOsc;
      }
      if (foreSailRef.current) {
        foreSailRef.current.rotation.y = billowBase * 0.9 + windOsc * 0.8;
      }
      if (mizzenSailRef.current) {
        mizzenSailRef.current.rotation.y = billowBase * 0.85 + Math.sin(t * 0.95 + 1.2) * 0.015;
      }

      // Flag flutter — fast, lively, independent of waves
      if (flagRef.current) {
        flagRef.current.rotation.y =
          Math.sin(t * 4.2) * 0.18 +
          Math.sin(t * 7.1 + 0.4) * 0.08;
        flagRef.current.rotation.z =
          Math.sin(t * 3.5 + 1.0) * 0.06;
      }
    }
  });

  const rotY = rotationYOverride ?? -0.6;
  const showSails = stage === "shipped";
  const showMasts = stage === "setting_sail" || stage === "shipped";

  return (
    <group
      ref={groupRef}
      position={position}
      scale={scale}
      rotation={[0, rotY, 0]}
    >
      {/* ── Hull or Unpainted Oak Keel/Ribs Frame ── */}
      {stage === "building" ? (
        <group>
          <mesh position={[0, -0.15, 0]}>
            <boxGeometry args={[3.9, 0.14, 0.16]} />
            <meshStandardMaterial color="#6e4726" roughness={0.9} />
          </mesh>
          {[-1.3, -0.65, 0, 0.65, 1.3].map((rx) => (
            <mesh key={rx} position={[rx, 0.05, 0]}>
              <boxGeometry args={[0.1, 0.36, 0.88 - Math.abs(rx) * 0.34]} />
              <meshStandardMaterial color="#8c5c32" roughness={0.9} wireframe />
            </mesh>
          ))}
        </group>
      ) : (
        <mesh geometry={hullGeo} material={hullMat} castShadow={false} />
      )}

      {showMasts && (
        <>
          {/* ── Main mast (center) — tallest ── */}
          <mesh position={[-0.1, 0.28 + 1.4, 0]} geometry={mastGeo} material={mastMat} />
          <mesh
            position={[-0.1, 0.28 + 2.2, 0]}
            rotation={[0, 0, Math.PI / 2]}
            geometry={yardGeo}
            material={mastMat}
          />
          {showSails && (
            <mesh
              ref={mainSailRef}
              position={[-0.1, 0.28 + 1.3, 0.12]}
              rotation={[0.08, 0.15, 0]}
              geometry={mainSailGeo}
              material={sailMat}
            />
          )}

          {/* ── Fore mast (bow) ── */}
          <mesh position={[-1.1, 0.28 + 1.1, 0]} geometry={foreMastGeo} material={mastMat} />
          <mesh
            position={[-1.1, 0.28 + 1.75, 0]}
            rotation={[0, 0, Math.PI / 2]}
            geometry={foreYardGeo}
            material={mastMat}
          />
          {showSails && (
            <mesh
              ref={foreSailRef}
              position={[-1.1, 0.28 + 0.9, 0.1]}
              rotation={[0.06, 0.12, 0]}
              geometry={foreSailGeo}
              material={sailMat}
            />
          )}

          {/* ── Mizzen mast (stern) ── */}
          <mesh position={[1.3, 0.28 + 0.9, 0]} geometry={mizzenMastGeo} material={mastMat} />
          <mesh
            position={[1.3, 0.28 + 1.35, 0]}
            rotation={[0, 0, Math.PI / 2]}
            geometry={foreYardGeo}
            material={mastMat}
          />
          {showSails && (
            <mesh
              ref={mizzenSailRef}
              position={[1.3, 0.28 + 0.55, 0.1]}
              rotation={[0.05, 0.1, 0]}
              geometry={mizzenSailGeo}
              material={sailMat}
            />
          )}

          {/* ── Flag on main mast top — flutters independently ── */}
          {showSails && (
            <mesh
              ref={flagRef}
              position={[-0.1 + 0.12, 0.28 + 2.82, 0]}
              geometry={flagGeo}
              material={flagMat}
            />
          )}
        </>
      )}
    </group>
  );
}
