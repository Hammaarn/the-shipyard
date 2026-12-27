/**
 * The archipelago as one height field, in metres. The same function builds the rock mesh and the
 * ground map the sea reads, so foam, shallows and shadows always follow the real shoreline.
 */

export interface Dome {
  cx: number;
  cz: number;
  rx: number;
  rz: number;
  peak: number;
  seed: number;
}

export interface Footprint {
  kind: "house" | "tree" | "tower";
  x: number;
  z: number;
  halfW: number;
  halfD: number;
  rot: number;
  top: number;
  /** Floor height of a building. The rock is levelled to it. */
  floor?: number;
}

export interface Island {
  worldX: number;
  worldZ: number;
  scale: number;
  heading: number;
  draftOffset: number;
  domes: readonly Dome[];
  footprints: readonly Footprint[];
}

export const GROUND = { size: 512, originX: -150, originZ: -170, extent: 300 } as const;

export interface TreePoint {
  x: number;
  y: number;
  z: number;
  scale: number;
  lean: number;
  kind: "pine" | "shrub";
}

export interface TerrainData {
  vertexData: Float32Array;
  indices: Uint32Array;
  /** Pairs per cell: ground height, height of whatever casts shadow there. */
  ground: Float32Array;
  trees: TreePoint[];
}

const SEABED = -9;

function hash2(x: number, y: number): number {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function noise2(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

const smooth = (v: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

interface WorldDome extends Dome {
  island: Island;
  cos: number;
  sin: number;
  x: number;
  z: number;
  reach: number;
}

function toWorldDomes(islands: readonly Island[]): WorldDome[] {
  return islands.flatMap((island) => {
    const cos = Math.cos(island.heading);
    const sin = Math.sin(island.heading);
    return island.domes.map((d) => ({
      ...d,
      island,
      cos,
      sin,
      x: island.worldX + island.scale * (d.cx * cos + d.cz * sin),
      z: island.worldZ + island.scale * (-d.cx * sin + d.cz * cos),
      reach: island.scale * Math.max(d.rx, d.rz) * 1.9,
    }));
  });
}

function domeHeight(d: WorldDome, wx: number, wz: number): number {
  const s = d.island.scale;
  const dx = (wx - d.island.worldX) / s;
  const dz = (wz - d.island.worldZ) / s;
  const lx = dx * d.cos - dz * d.sin - d.cx;
  const lz = dx * d.sin + dz * d.cos - d.cz;
  const a = Math.atan2(lz / d.rz, lx / d.rx);
  const lobe =
    1 + 0.18 * Math.sin(a * 2 + d.seed) + 0.11 * Math.cos(a * 3 - d.seed * 1.3) + 0.06 * Math.sin(a * 5 + d.seed * 0.7);
  const r = Math.hypot(lx / d.rx, lz / d.rz) / lobe;
  if (r >= 1) return s * (-0.35 - (r - 1) * 0.9) + d.island.draftOffset;
  const bell = Math.cos(r * Math.PI * 0.5);
  const ridge = 0.08 * Math.sin(a * 3 + r * 4 + d.seed) * r * (1 - r * 0.5);
  return s * (-0.35 + (d.peak + 0.35) * Math.pow(bell, 1.35) + ridge) + d.island.draftOffset;
}

export function buildTerrain(islands: readonly Island[]): TerrainData {
  const domes = toWorldDomes(islands);
  const prints = islands.flatMap((i) => {
    const cos = Math.cos(i.heading);
    const sin = Math.sin(i.heading);
    return i.footprints.map((f) => ({
      kind: f.kind,
      x: i.worldX + i.scale * (f.x * cos + f.z * sin),
      z: i.worldZ + i.scale * (-f.x * sin + f.z * cos),
      halfW: f.halfW * i.scale,
      halfD: f.halfD * i.scale,
      rot: f.rot + i.heading,
      top: f.top * i.scale + i.draftOffset,
      floor: f.floor === undefined ? undefined : f.floor * i.scale + i.draftOffset,
    }));
  });

  const heightAt = (x: number, z: number, near: readonly WorldDome[] = domes): number => {
    let h = SEABED;
    for (const d of near) {
      if (Math.abs(x - d.x) > d.reach || Math.abs(z - d.z) > d.reach) continue;
      const v = domeHeight(d, x, z);
      // Soft union, so neighbouring rocks grow together
      const k = 1.6;
      const t = Math.max(0, k - Math.abs(h - v)) / k;
      h = Math.max(h, v) + t * t * k * 0.25;
    }
    let calm = 1;
    for (const p of prints) {
      if (p.kind === "tree") continue;
      const r = Math.hypot(p.halfW, p.halfD);
      const away = Math.hypot(x - p.x, z - p.z);
      if (away > r * 3.4) continue;
      calm = Math.min(calm, smooth(away, r * 0.9, r * 1.9));
      if (p.floor === undefined) continue;
      // A shelf under the walls, falling off as a natural bank
      const shelf = p.floor - 0.12 - Math.max(0, away - r * 1.02) * 0.62 - Math.max(0, away - r * 1.7) * 0.9;
      const k = 2.2;
      const t = Math.max(0, k - Math.abs(h - shelf)) / k;
      h = away < r * 1.02 ? Math.max(h * 0.15 + shelf * 0.85, shelf) : Math.max(h, shelf) + t * t * k * 0.22;
      if (away < r * 1.02) h = shelf;
    }
    if (h < -4) return Math.max(h, SEABED);
    // Ice-smoothed on one side, broken on the other: ledges run with the bedrock
    const run = x * 0.82 + z * 0.57;
    const across = -x * 0.57 + z * 0.82;
    const swell = (noise2(x * 0.085 + 7, z * 0.085) - 0.5) * 2.6;
    const ledge = Math.abs(noise2(run * 0.09, across * 0.34 + 20) - 0.5) * 2;
    const steps = (1 - smooth(ledge, 0, 0.22)) * -0.8;
    const rubble = (noise2(x * 0.55, z * 0.55) - 0.5) * 0.55 + (noise2(x * 1.3 + 3, z * 1.3) - 0.5) * 0.2;
    return h + (swell + steps + rubble) * calm * smooth(h, -4, 0.8);
  };

  // --- ground map, with shadow casters stamped on top
  const n = GROUND.size;
  const cell = GROUND.extent / n;
  const ground = new Float32Array(n * n * 2);
  for (let iz = 0; iz < n; iz++) {
    const z = GROUND.originZ + (iz + 0.5) * cell;
    const row = domes.filter((d) => Math.abs(z - d.z) <= d.reach);
    for (let ix = 0; ix < n; ix++) {
      const h = row.length ? heightAt(GROUND.originX + (ix + 0.5) * cell, z, row) : SEABED;
      const o = (iz * n + ix) * 2;
      ground[o] = h;
      ground[o + 1] = h;
    }
  }

  // --- rock mesh, one fine patch per island and a coarser one for the far skerries
  const verts: number[] = [];
  const idx: number[] = [];
  for (const island of islands) {
    const own = domes.filter((d) => d.island === island);
    const far = island.worldZ < -120;
    const step = far ? 1.5 : 0.42;
    const pad = 3;
    const minX = Math.min(...own.map((d) => d.x - island.scale * d.rx * 1.4)) - pad;
    const maxX = Math.max(...own.map((d) => d.x + island.scale * d.rx * 1.4)) + pad;
    const minZ = Math.min(...own.map((d) => d.z - island.scale * Math.max(d.rx, d.rz) * 1.4)) - pad;
    const maxZ = Math.max(...own.map((d) => d.z + island.scale * Math.max(d.rx, d.rz) * 1.4)) + pad;
    const nx = Math.ceil((maxX - minX) / step) + 1;
    const nz = Math.ceil((maxZ - minZ) / step) + 1;
    const near = domes.filter((d) => d.x + d.reach > minX && d.x - d.reach < maxX && d.z + d.reach > minZ && d.z - d.reach < maxZ);
    const hs = new Float32Array(nx * nz);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) hs[j * nx + i] = heightAt(minX + i * step, minZ + j * step, near);
    const id = new Int32Array(nx * nz).fill(-1);
    const vertex = (i: number, j: number): number => {
      const k = j * nx + i;
      if (id[k] >= 0) return id[k];
      const l = hs[j * nx + Math.max(0, i - 1)];
      const r = hs[j * nx + Math.min(nx - 1, i + 1)];
      const u = hs[Math.max(0, j - 1) * nx + i];
      const d = hs[Math.min(nz - 1, j + 1) * nx + i];
      const gx = (l - r) / (2 * step);
      const gz = (u - d) / (2 * step);
      const len = Math.hypot(gx, 1, gz);
      id[k] = verts.length / 6;
      verts.push(minX + i * step, hs[k], minZ + j * step, gx / len, 1 / len, gz / len);
      return id[k];
    };
    for (let j = 0; j < nz - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const top = Math.max(hs[j * nx + i], hs[j * nx + i + 1], hs[(j + 1) * nx + i], hs[(j + 1) * nx + i + 1]);
        if (top < -2.6) continue;
        const a = vertex(i, j);
        const b = vertex(i + 1, j);
        const c = vertex(i + 1, j + 1);
        const d = vertex(i, j + 1);
        idx.push(a, d, c, a, c, b);
      }
    }
  }

  // --- pines and juniper where soil would gather
  const trees: TreePoint[] = [];
  islands.forEach((island, k) => {
    const own = domes.filter((d) => d.island === island);
    const far = island.worldZ < -120;
    for (const d of own) {
      const tries = far ? 26 : 40;
      for (let i = 0; i < tries; i++) {
        const a = hash2(i * 7 + k * 131, 11 + Math.round(d.seed * 10)) * Math.PI * 2;
        const r = Math.sqrt(hash2(i * 13 + k * 17, 29 + Math.round(d.seed * 10))) * 0.62 * island.scale;
        const x = d.x + Math.cos(a) * r * d.rx;
        const z = d.z + Math.sin(a) * r * d.rz;
        const y = heightAt(x, z);
        if (y < 2.4) continue;
        const slope = Math.abs(heightAt(x + 0.8, z) - y) + Math.abs(heightAt(x, z + 0.8) - y);
        if (slope > 1.0) continue;
        if (prints.some((p) => Math.hypot(p.x - x, p.z - z) < Math.hypot(p.halfW, p.halfD) + (p.kind === "tree" ? 1.6 : 2.6))) continue;
        if (trees.some((t) => Math.hypot(t.x - x, t.z - z) < (far ? 3.4 : 2.7))) continue;
        const pick = hash2(i + 401, k + 83);
        const kind = pick < (far ? 0.85 : 0.42) ? "pine" : "shrub";
        const size = hash2(i + 57, k + 7);
        trees.push({ x, y, z, kind, lean: (size - 0.5) * 0.5, scale: kind === "pine" ? 6.5 + size * 6 : 0.9 + size * 1.1 });
      }
    }
  });

  const stamp = (x: number, z: number, reach: number, at: (dx: number, dz: number) => number) => {
    const i0 = Math.max(0, Math.floor((x - reach - GROUND.originX) / cell));
    const i1 = Math.min(n - 1, Math.ceil((x + reach - GROUND.originX) / cell));
    const j0 = Math.max(0, Math.floor((z - reach - GROUND.originZ) / cell));
    const j1 = Math.min(n - 1, Math.ceil((z + reach - GROUND.originZ) / cell));
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const o = (j * n + i) * 2 + 1;
        ground[o] = Math.max(ground[o], at(GROUND.originX + (i + 0.5) * cell - x, GROUND.originZ + (j + 0.5) * cell - z));
      }
    }
  };
  for (const p of prints) {
    const c = Math.cos(p.rot);
    const s = Math.sin(p.rot);
    stamp(p.x, p.z, Math.hypot(p.halfW, p.halfD) + 1, (dx, dz) => {
      if (p.kind === "tree") return Math.hypot(dx, dz) < p.halfW ? p.top - (Math.hypot(dx, dz) / p.halfW) * p.top * 0.45 : SEABED;
      const lx = Math.abs(dx * c - dz * s);
      const lz = Math.abs(dx * s + dz * c);
      return lx < p.halfW && lz < p.halfD ? p.top - (p.kind === "house" ? (lx / p.halfW) * p.halfW * 0.6 : 0) : SEABED;
    });
  }
  for (const t of trees) {
    const r = t.kind === "pine" ? t.scale * 0.2 : t.scale * 0.8;
    const top = t.y + (t.kind === "pine" ? t.scale : t.scale * 0.8);
    stamp(t.x, t.z, r, (dx, dz) => {
      const q = Math.hypot(dx, dz) / r;
      return q < 1 ? top - q * (top - t.y) * 0.6 : SEABED;
    });
  }

  return { vertexData: new Float32Array(verts), indices: new Uint32Array(idx), ground, trees };
}

/** Low skerries on the horizon, so the sea has a far side. */
export const FAR_ISLANDS: readonly Omit<Island, "footprints">[] = [
  [-210, -235, 26, 0.3, 0.5],
  [-120, -300, 34, -0.2, 0.42],
  [-30, -250, 22, 0.5, 0.36],
  [70, -320, 36, 0.1, 0.46],
  [150, -230, 24, -0.4, 0.5],
  [240, -290, 34, 0.25, 0.44],
].map(([worldX, worldZ, scale, heading, peak], i) => ({
  worldX,
  worldZ,
  scale,
  heading,
  draftOffset: -0.5,
  domes: [
    { cx: 0, cz: 0, rx: 2.4, rz: 0.9, peak, seed: 1.7 + i * 2.3 },
    { cx: 1.7, cz: 0.2, rx: 1.3, rz: 0.7, peak: peak * 0.7, seed: 4.1 + i },
    { cx: -1.9, cz: -0.1, rx: 1.0, rz: 0.6, peak: peak * 0.55, seed: 2.2 + i * 1.7 },
  ],
}));
