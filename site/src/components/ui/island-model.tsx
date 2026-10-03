"use client";

import { useMemo, useRef, useEffect } from "react";
import * as THREE from "three";

// ─────────────────────────────────────────────────────────────────────────────
// Skärgård Island Models — Swedish archipelago granite formations
//
// APPROACH: Zero vertex displacement. No gaps possible.
//
// Each island is built from multiple overlapping SphereGeometry blobs,
// each positioned, scaled non-uniformly, and slightly rotated to create
// organic geological form through composition rather than deformation.
//
// Why this works:
//   - SphereGeometry is always watertight by construction
//   - Non-uniform scale (scaleX ≠ scaleY ≠ scaleZ) creates ellipsoid rock forms
//   - Overlapping blobs suggest rock mass accumulation, glaciation, erosion
//   - No vertex is ever moved — no gaps, ever
//
// Three variants:
//   default — medium rounded granite knoll with vegetation
//   low     — flat skärgård skerries, barely clearing waterline
//   rocky   — tall dramatic cliff face, column-like
//
// Each island: main body + 2–3 secondary blobs + vegetation canopy
// Static geometry: matrixAutoUpdate = false, zero per-frame cost
// Deterministic: seeded random per position, same shape every render
// ─────────────────────────────────────────────────────────────────────────────

// ── Color palette ────────────────────────────────────────────────────────────
const ROCK_BASE = "#7A8090";    // Swedish granite — warm blue-grey
const ROCK_SHADOW = "#585F6E";  // Darker face — crevice depth
const ROCK_WET = "#5A6070";     // Below waterline — darker, wetter
const VEG_TOP = "#4A7A38";      // Forest canopy — dark Swedish green
const VEG_MOSS = "#3D6B50";     // Moss on lower rocks — cooler teal-green
const TREE_TRUNK = "#3B2F2F";   // Dark pine bark
const TREE_LEAVES = "#2D4C2B";  // Deep pine green

// ── Seeded random ─────────────────────────────────────────────────────────────
function makeRng(seed: number) {
  let s = (seed ^ 0xdeadbeef) >>> 0;
  return {
    next(): number {
      s = Math.imul(s ^ (s >>> 16), 0x45d9f3b);
      s = Math.imul(s ^ (s >>> 16), 0x45d9f3b);
      s ^= s >>> 16;
      return (s >>> 0) / 0xffffffff;
    },
    range(lo: number, hi: number): number {
      return lo + this.next() * (hi - lo);
    },
  };
}

// ── Sphere geometry factory ───────────────────────────────────────────────────
// SphereGeometry with enough segments to look smooth at island scale.
// widthSegments=20, heightSegments=14 — enough for smooth silhouette,
// small enough to stay performant across 6–8 islands per scene.
function makeSphere(radius: number): THREE.SphereGeometry {
  return new THREE.SphereGeometry(radius, 20, 14);
}

// ── Blob descriptor ──────────────────────────────────────────────────────────
interface Blob {
  pos: THREE.Vector3;
  scale: THREE.Vector3;
  rotation: THREE.Euler;
  material: "rock" | "rockDark" | "rockWet" | "veg" | "moss";
}

// ── Tree descriptor ──────────────────────────────────────────────────────────
interface TreeData {
  pos: [number, number, number];
  scale: number;
}

function buildTrees(variant: string, rng: ReturnType<typeof makeRng>): TreeData[] {
  const trees: TreeData[] = [];
  
  if (variant === "rocky") {
    // A tight cluster of 3-4 trees on the peak
    for(let i=0; i<4; i++) {
       trees.push({
         pos: [rng.range(-0.15, 0.2), rng.range(2.0, 2.3), rng.range(-0.15, 0.15)],
         scale: rng.range(0.4, 0.8)
       });
    }
  } else if (variant === "default") {
    // 8-12 trees scattered across the main dome
    for(let i=0; i<12; i++) {
       const angle = rng.range(0, Math.PI * 2);
       const r = rng.range(0.1, 0.65);
       trees.push({
         pos: [Math.cos(angle)*r, rng.range(1.2, 1.55) - r*0.3, Math.sin(angle)*r],
         scale: rng.range(0.5, 0.95)
       });
    }
  } else if (variant === "low") {
    // sparse 1-3 trees
    for(let i=0; i<3; i++) {
       trees.push({
         pos: [rng.range(-0.35, 0.35), rng.range(0.25, 0.4), rng.range(-0.35, 0.35)],
         scale: rng.range(0.3, 0.55)
       });
    }
  }
  return trees;
}

// ── Island configuration by variant ──────────────────────────────────────────
//
// Each blob is a sphere, non-uniformly scaled into an ellipsoid.
// Overlapping blobs build up rock mass. Vegetation sits on top.
//
// Coordinate system: Y is up. Islands protrude above Y=0 (waterline).
// The bottom half of each sphere dips below waterline — invisible, fine.

function buildBlobs(variant: string, rng: ReturnType<typeof makeRng>): Blob[] {
  const blobs: Blob[] = [];

  if (variant === "low") {
    // ── Flat skärgård skerry ───────────────────────────────────────────────
    // Characteristic low granite slab, barely above waterline.
    // Wide and flat, like a glacier ground it down.

    // Main slab — very wide, very flat ellipsoid
    blobs.push({
      pos: new THREE.Vector3(0, rng.range(0.05, 0.15), 0),
      scale: new THREE.Vector3(
        rng.range(1.6, 2.0),  // wide X
        rng.range(0.18, 0.28), // flat Y
        rng.range(1.2, 1.6)   // wide Z
      ),
      rotation: new THREE.Euler(0, rng.range(0, Math.PI), 0),
      material: "rock",
    });

    // Secondary slab — offset, slightly lower, adds geological layering
    blobs.push({
      pos: new THREE.Vector3(rng.range(0.4, 0.9), rng.range(-0.05, 0.08), rng.range(-0.5, -0.2)),
      scale: new THREE.Vector3(
        rng.range(0.8, 1.3),
        rng.range(0.12, 0.22),
        rng.range(0.7, 1.1)
      ),
      rotation: new THREE.Euler(0, rng.range(0, Math.PI), 0),
      material: "rockDark",
    });

    // Wet base visible at water edge — slightly submerged blob
    blobs.push({
      pos: new THREE.Vector3(rng.range(-0.3, 0.3), rng.range(-0.2, -0.1), rng.range(-0.3, 0.3)),
      scale: new THREE.Vector3(rng.range(1.8, 2.2), rng.range(0.2, 0.3), rng.range(1.4, 1.8)),
      rotation: new THREE.Euler(0, rng.range(0, Math.PI * 2), 0),
      material: "rockWet",
    });

    // Sparse moss patch on top
    blobs.push({
      pos: new THREE.Vector3(rng.range(-0.2, 0.2), rng.range(0.2, 0.35), rng.range(-0.2, 0.2)),
      scale: new THREE.Vector3(rng.range(0.5, 0.9), rng.range(0.08, 0.14), rng.range(0.4, 0.8)),
      rotation: new THREE.Euler(0, rng.range(0, Math.PI * 2), 0),
      material: "moss",
    });

  } else if (variant === "rocky") {
    // ── Tall cliff formation ───────────────────────────────────────────────
    // Column-like granite knoll. Swedish west-coast cliff character.
    // Tall, narrow top, wider base, rough face.

    // Main column — tall, slightly tilted
    blobs.push({
      pos: new THREE.Vector3(rng.range(-0.1, 0.1), rng.range(0.7, 1.0), rng.range(-0.1, 0.1)),
      scale: new THREE.Vector3(
        rng.range(0.75, 0.95),
        rng.range(1.4, 1.8),  // tall Y
        rng.range(0.7, 0.9)
      ),
      rotation: new THREE.Euler(rng.range(-0.08, 0.08), rng.range(0, Math.PI * 2), rng.range(-0.08, 0.08)),
      material: "rock",
    });

    // Base mass — wider, lower, fills out the base
    blobs.push({
      pos: new THREE.Vector3(rng.range(-0.1, 0.2), rng.range(0.15, 0.35), rng.range(-0.1, 0.1)),
      scale: new THREE.Vector3(
        rng.range(1.1, 1.4),
        rng.range(0.5, 0.7),
        rng.range(1.0, 1.3)
      ),
      rotation: new THREE.Euler(0, rng.range(0, Math.PI), 0),
      material: "rockDark",
    });

    // Secondary boulder — offset, adds geological complexity
    blobs.push({
      pos: new THREE.Vector3(rng.range(0.5, 0.9), rng.range(0.1, 0.4), rng.range(0.3, 0.7)),
      scale: new THREE.Vector3(
        rng.range(0.5, 0.75),
        rng.range(0.5, 0.8),
        rng.range(0.5, 0.7)
      ),
      rotation: new THREE.Euler(rng.range(-0.1, 0.1), rng.range(0, Math.PI * 2), rng.range(-0.1, 0.1)),
      material: "rock",
    });

    // Waterline wet rock
    blobs.push({
      pos: new THREE.Vector3(0, rng.range(-0.2, -0.05), 0),
      scale: new THREE.Vector3(rng.range(1.3, 1.6), rng.range(0.25, 0.35), rng.range(1.2, 1.5)),
      rotation: new THREE.Euler(0, rng.range(0, Math.PI * 2), 0),
      material: "rockWet",
    });

    // Small dark vegetation cluster on cliff top
    blobs.push({
      pos: new THREE.Vector3(rng.range(-0.1, 0.15), rng.range(1.7, 2.2), rng.range(-0.1, 0.1)),
      scale: new THREE.Vector3(rng.range(0.25, 0.45), rng.range(0.2, 0.4), rng.range(0.25, 0.45)),
      rotation: new THREE.Euler(0, rng.range(0, Math.PI * 2), 0),
      material: "veg",
    });

  } else {
    // ── Default — medium rounded knoll ─────────────────────────────────────
    // Classic Swedish skärgård island. Rounded granite dome,
    // smoothed by glaciation. Vegetation on top.

    // Main dome — primary rock mass
    blobs.push({
      pos: new THREE.Vector3(rng.range(-0.05, 0.05), rng.range(0.5, 0.75), rng.range(-0.05, 0.05)),
      scale: new THREE.Vector3(
        rng.range(1.0, 1.3),
        rng.range(0.85, 1.1),
        rng.range(1.0, 1.2)
      ),
      rotation: new THREE.Euler(0, rng.range(0, Math.PI * 2), 0),
      material: "rock",
    });

    // Lower shoulder — widens the base, classical dome silhouette
    blobs.push({
      pos: new THREE.Vector3(rng.range(-0.1, 0.1), rng.range(0.1, 0.3), rng.range(-0.1, 0.1)),
      scale: new THREE.Vector3(
        rng.range(1.3, 1.6),
        rng.range(0.45, 0.65),
        rng.range(1.2, 1.5)
      ),
      rotation: new THREE.Euler(0, rng.range(0, Math.PI), 0),
      material: "rockDark",
    });

    // Secondary boulder — offset for geological interest
    blobs.push({
      pos: new THREE.Vector3(rng.range(0.6, 1.0), rng.range(0.1, 0.35), rng.range(0.2, 0.6)),
      scale: new THREE.Vector3(
        rng.range(0.45, 0.7),
        rng.range(0.4, 0.6),
        rng.range(0.4, 0.65)
      ),
      rotation: new THREE.Euler(rng.range(-0.15, 0.15), rng.range(0, Math.PI * 2), rng.range(-0.15, 0.15)),
      material: "rockDark",
    });

    // Waterline base
    blobs.push({
      pos: new THREE.Vector3(rng.range(-0.1, 0.1), rng.range(-0.2, -0.05), rng.range(-0.1, 0.1)),
      scale: new THREE.Vector3(rng.range(1.5, 1.9), rng.range(0.25, 0.35), rng.range(1.4, 1.7)),
      rotation: new THREE.Euler(0, rng.range(0, Math.PI * 2), 0),
      material: "rockWet",
    });

    // Vegetation canopy — wide flattened blob on peak
    blobs.push({
      pos: new THREE.Vector3(rng.range(-0.1, 0.15), rng.range(1.25, 1.5), rng.range(-0.1, 0.1)),
      scale: new THREE.Vector3(
        rng.range(0.6, 0.9),
        rng.range(0.25, 0.4),  // flat canopy
        rng.range(0.55, 0.85)
      ),
      rotation: new THREE.Euler(0, rng.range(0, Math.PI * 2), 0),
      material: "veg",
    });

    // Secondary vegetation — moss on shoulder
    blobs.push({
      pos: new THREE.Vector3(rng.range(-0.4, -0.1), rng.range(0.9, 1.1), rng.range(0.1, 0.4)),
      scale: new THREE.Vector3(
        rng.range(0.3, 0.55),
        rng.range(0.15, 0.25),
        rng.range(0.3, 0.5)
      ),
      rotation: new THREE.Euler(0, rng.range(0, Math.PI * 2), 0),
      material: "moss",
    });
  }

  return blobs;
}

// ── Materials ─────────────────────────────────────────────────────────────────
// Created once and shared — no per-mesh material instances needed.
// roughness 0.95 = granite surface, non-specular, diffuse-dominant.
const MATERIALS: Record<string, THREE.MeshStandardMaterial> = {};

function getMaterials() {
  if (Object.keys(MATERIALS).length === 0) {
    MATERIALS.rock = new THREE.MeshStandardMaterial({ color: ROCK_BASE, roughness: 0.95, metalness: 0.0 });
    MATERIALS.rockDark = new THREE.MeshStandardMaterial({ color: ROCK_SHADOW, roughness: 0.97, metalness: 0.0 });
    MATERIALS.rockWet = new THREE.MeshStandardMaterial({ color: ROCK_WET, roughness: 0.85, metalness: 0.05 });
    MATERIALS.veg = new THREE.MeshStandardMaterial({ color: VEG_TOP, roughness: 0.92, metalness: 0.0 });
    MATERIALS.moss = new THREE.MeshStandardMaterial({ color: VEG_MOSS, roughness: 0.93, metalness: 0.0 });
    MATERIALS.trunk = new THREE.MeshStandardMaterial({ color: TREE_TRUNK, roughness: 0.9, metalness: 0.0 });
    MATERIALS.leaves = new THREE.MeshStandardMaterial({ color: TREE_LEAVES, roughness: 0.85, metalness: 0.0 });
  }
  return MATERIALS;
}

// ── Shared base sphere ────────────────────────────────────────────────────────
// All blobs share the SAME SphereGeometry — only the mesh scale differs.
// This is key: 1 draw call per material type if batched, and geometry
// is created exactly once in module scope.
let _sphereGeo: THREE.SphereGeometry | null = null;
let _trunkGeo: THREE.CylinderGeometry | null = null;
let _canopyGeo: THREE.ConeGeometry | null = null;

function getSharedSphere(): THREE.SphereGeometry {
  if (!_sphereGeo) _sphereGeo = makeSphere(1.0);
  return _sphereGeo;
}

function getSharedTrunk(): THREE.CylinderGeometry {
  if (!_trunkGeo) {
    _trunkGeo = new THREE.CylinderGeometry(0.03, 0.06, 0.4, 5);
    _trunkGeo.translate(0, 0.2, 0); // pivot at base
  }
  return _trunkGeo;
}

function getSharedCanopy(): THREE.ConeGeometry {
  if (!_canopyGeo) {
    _canopyGeo = new THREE.ConeGeometry(0.25, 0.7, 6);
    _canopyGeo.translate(0, 0.35, 0); // pivot at base
  }
  return _canopyGeo;
}

// ── Props ─────────────────────────────────────────────────────────────────────
interface IslandModelProps {
  position: [number, number, number];
  scale?: number;
  variant?: "default" | "low" | "rocky";
}

// ── Component ─────────────────────────────────────────────────────────────────
export function IslandModel({
  position,
  scale = 1,
  variant = "default",
}: IslandModelProps) {
  const groupRef = useRef<THREE.Group>(null!);

  // Seed deterministically from position — same island shape every render
  const seed = Math.abs(
    Math.round(position[0] * 137 + position[1] * 31 + position[2] * 73)
  );
  const rng = useMemo(() => makeRng(seed), [seed]);
  const blobs = useMemo(() => buildBlobs(variant, rng), [variant, rng]);
  
  // Create a separate RNG for trees so we don't mess up blob sequences
  const treeRng = useMemo(() => makeRng(seed + 123), [seed]);
  const trees = useMemo(() => buildTrees(variant, treeRng), [variant, treeRng]);

  const sphereGeo = getSharedSphere();
  const trunkGeo = getSharedTrunk();
  const canopyGeo = getSharedCanopy();
  const mats = getMaterials();

  // Static geometry — no per-frame matrix updates on the group
  useEffect(() => {
    if (!groupRef.current) return;
    groupRef.current.matrixAutoUpdate = false;
    groupRef.current.updateMatrix();

    // Also freeze all child meshes
    groupRef.current.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.matrixAutoUpdate = false;
        child.updateMatrix();
      }
    });
  }, [position, scale, variant]);

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {blobs.map((blob, i) => (
        <mesh
          key={`blob-${i}`}
          geometry={sphereGeo}
          material={mats[blob.material]}
          position={blob.pos}
          scale={blob.scale}
          rotation={blob.rotation}
        />
      ))}
      {trees.map((tree, i) => (
        <group key={`tree-${i}`} position={tree.pos} scale={tree.scale}>
          <mesh geometry={trunkGeo} material={mats.trunk} />
          {/* Main canopy */}
          <mesh geometry={canopyGeo} material={mats.leaves} position={[0, 0.2, 0]} />
          {/* Secondary slightly smaller canopy layer to give pine tree shape */}
          <mesh geometry={canopyGeo} material={mats.leaves} position={[0, 0.45, 0]} scale={0.7} />
        </group>
      ))}
    </group>
  );
}
