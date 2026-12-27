import { VesselStatus, VesselType } from "@/types/member";

export interface MeshBuffers {
  vertexData: Float32Array;
  indices: Uint32Array;
  vertexCount: number;
  indexCount: number;
}

export interface ShipMeshSet {
  solid: MeshBuffers;
  sails: MeshBuffers;
}

type Vec3 = readonly [number, number, number];

/**
 * Material classes encoded in vertex attribute `matInfo.x`:
 * 0 = Dark hull & spars wood
 * 1 = Warm oak deck & cabin wood
 * 2 = Sunlit canvas sail
 * 3 = Polished maritime brass
 * 4 = Warm glowing cabin / masthead lantern (HDR emissive)
 * 5 = Vibrant pennant flag accent
 *
 * Animation mask encoded in `matInfo.y`:
 * 0 = Rigid hull/spar
 * 1 = Wind-breathing sail cloth
 * 2 = Fluttering masthead pennant
 */
class MeshBuilder {
  private verts: number[] = [];
  private idxs: number[] = [];

  addVertex(pos: Vec3, norm: Vec3, col: Vec3, matType: number, animMask = 0): number {
    const idx = this.verts.length / 11;
    this.verts.push(
      pos[0], pos[1], pos[2],
      norm[0], norm[1], norm[2],
      col[0], col[1], col[2],
      matType, animMask
    );
    return idx;
  }

  addTriangle(a: number, b: number, c: number) {
    this.idxs.push(a, b, c);
  }

  addFlatTri(p0: Vec3, p1: Vec3, p2: Vec3, col: Vec3, matType: number, animMask = 0) {
    const n = computeNormal(p0, p1, p2);
    const i0 = this.addVertex(p0, n, col, matType, animMask);
    const i1 = this.addVertex(p1, n, col, matType, animMask);
    const i2 = this.addVertex(p2, n, col, matType, animMask);
    this.addTriangle(i0, i1, i2);
  }

  addFlatQuad(p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3, col: Vec3, matType: number, animMask = 0) {
    const n = computeNormal(p0, p1, p2);
    const i0 = this.addVertex(p0, n, col, matType, animMask);
    const i1 = this.addVertex(p1, n, col, matType, animMask);
    const i2 = this.addVertex(p2, n, col, matType, animMask);
    const i3 = this.addVertex(p3, n, col, matType, animMask);
    this.addTriangle(i0, i1, i2);
    this.addTriangle(i0, i2, i3);
  }

  addBox(
    cx: number, cy: number, cz: number,
    sx: number, sy: number, sz: number,
    col: Vec3, matType: number, rotZ = 0
  ) {
    const hx = sx * 0.5;
    const hy = sy * 0.5;
    const hz = sz * 0.5;
    const c = Math.cos(rotZ);
    const s = Math.sin(rotZ);

    const pt = (x: number, y: number, z: number): Vec3 => [
      cx + x * c - y * s,
      cy + x * s + y * c,
      cz + z,
    ];

    const v000 = pt(-hx, -hy, -hz);
    const v100 = pt(hx, -hy, -hz);
    const v110 = pt(hx, hy, -hz);
    const v010 = pt(-hx, hy, -hz);
    const v001 = pt(-hx, -hy, hz);
    const v101 = pt(hx, -hy, hz);
    const v111 = pt(hx, hy, hz);
    const v011 = pt(-hx, hy, hz);

    this.addFlatQuad(v001, v101, v111, v011, col, matType); // +Z
    this.addFlatQuad(v100, v000, v010, v110, col, matType); // -Z
    this.addFlatQuad(v101, v100, v110, v111, col, matType); // +X
    this.addFlatQuad(v000, v001, v011, v010, col, matType); // -X
    this.addFlatQuad(v011, v111, v110, v010, col, matType); // +Y
    this.addFlatQuad(v000, v100, v101, v001, col, matType); // -Y
  }

  addCylinderSegment(
    p0: Vec3,
    p1: Vec3,
    r0: number,
    r1: number,
    sides: number,
    col: Vec3,
    matType: number
  ) {
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const dz = p1[2] - p0[2];
    const len = Math.hypot(dx, dy, dz) || 1;
    const axis: Vec3 = [dx / len, dy / len, dz / len];

    // Orthonormal basis perpendicular to axis
    const ref: Vec3 = Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const u = normalize(cross(ref, axis));
    const v = normalize(cross(axis, u));

    const ring0: number[] = [];
    const ring1: number[] = [];

    for (let i = 0; i <= sides; i++) {
      const a = (i / sides) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const nx = u[0] * ca + v[0] * sa;
      const ny = u[1] * ca + v[1] * sa;
      const nz = u[2] * ca + v[2] * sa;

      ring0.push(
        this.addVertex(
          [p0[0] + nx * r0, p0[1] + ny * r0, p0[2] + nz * r0],
          [nx, ny, nz],
          col,
          matType
        )
      );
      ring1.push(
        this.addVertex(
          [p1[0] + nx * r1, p1[1] + ny * r1, p1[2] + nz * r1],
          [nx, ny, nz],
          col,
          matType
        )
      );
    }

    for (let i = 0; i < sides; i++) {
      this.addTriangle(ring0[i], ring0[i + 1], ring1[i + 1]);
      this.addTriangle(ring0[i], ring1[i + 1], ring1[i]);
    }
  }

  /**
   * Curved subdivided quadrilateral sail with parabolic wind camber along +X/+Z.
   */
  addCurvedSail(
    topL: Vec3,
    topR: Vec3,
    botR: Vec3,
    botL: Vec3,
    camberVec: Vec3,
    col: Vec3,
    matType = 2,
    animMask = 1,
    segsU = 6,
    segsV = 6
  ) {
    const grid: number[][] = [];
    for (let iv = 0; iv <= segsV; iv++) {
      const v = iv / segsV;
      const row: number[] = [];
      for (let iu = 0; iu <= segsU; iu++) {
        const u = iu / segsU;
        // Bilinear interpolation
        const tx = topL[0] * (1 - u) + topR[0] * u;
        const ty = topL[1] * (1 - u) + topR[1] * u;
        const tz = topL[2] * (1 - u) + topR[2] * u;

        const bx = botL[0] * (1 - u) + botR[0] * u;
        const by = botL[1] * (1 - u) + botR[1] * u;
        const bz = botL[2] * (1 - u) + botR[2] * u;

        const belly = Math.sin(Math.PI * u) * Math.sin(Math.PI * v);
        const px = tx * (1 - v) + bx * v + camberVec[0] * belly;
        const py = ty * (1 - v) + by * v + camberVec[1] * belly;
        const pz = tz * (1 - v) + bz * v + camberVec[2] * belly;

        // Approximate outward canvas normal
        const edgeU: Vec3 = [topR[0] - topL[0], topR[1] - topL[1], topR[2] - topL[2]];
        const edgeV: Vec3 = [botL[0] - topL[0], botL[1] - topL[1], botL[2] - topL[2]];
        const baseNorm = normalize(cross(edgeU, edgeV));
        // Pin edge factor in animMask: 0 along top/luff/clew attachment, 1 in belly
        const edgeMotion = belly * animMask;

        row.push(this.addVertex([px, py, pz], baseNorm, col, matType, edgeMotion));
      }
      grid.push(row);
    }

    for (let iv = 0; iv < segsV; iv++) {
      for (let iu = 0; iu < segsU; iu++) {
        const a = grid[iv][iu];
        const b = grid[iv][iu + 1];
        const c = grid[iv + 1][iu + 1];
        const d = grid[iv + 1][iu];
        this.addTriangle(a, b, c);
        this.addTriangle(a, c, d);
      }
    }
  }

  /**
   * Triangular jib / staysail with graceful belly.
   */
  addTriSail(
    head: Vec3,
    tack: Vec3,
    clew: Vec3,
    camberVec: Vec3,
    col: Vec3,
    matType = 2,
    animMask = 1,
    segs = 5
  ) {
    const grid: number[][] = [];
    for (let iv = 0; iv <= segs; iv++) {
      const v = iv / segs; // 0 at head, 1 at foot (tack..clew)
      const row: number[] = [];
      for (let iu = 0; iu <= segs; iu++) {
        const u = iu / segs; // 0 at luff (head..tack), 1 at leech (head..clew)
        const footX = tack[0] * (1 - u) + clew[0] * u;
        const footY = tack[1] * (1 - u) + clew[1] * u;
        const footZ = tack[2] * (1 - u) + clew[2] * u;

        const belly = Math.sin(Math.PI * u) * Math.sin(Math.PI * v) * v;
        const px = head[0] * (1 - v) + footX * v + camberVec[0] * belly;
        const py = head[1] * (1 - v) + footY * v + camberVec[1] * belly;
        const pz = head[2] * (1 - v) + footZ * v + camberVec[2] * belly;

        const e1: Vec3 = [tack[0] - head[0], tack[1] - head[1], tack[2] - head[2]];
        const e2: Vec3 = [clew[0] - head[0], clew[1] - head[1], clew[2] - head[2]];
        const norm = normalize(cross(e1, e2));
        row.push(this.addVertex([px, py, pz], norm, col, matType, belly * animMask));
      }
      grid.push(row);
    }

    for (let iv = 0; iv < segs; iv++) {
      for (let iu = 0; iu < segs; iu++) {
        const a = grid[iv][iu];
        const b = grid[iv][iu + 1];
        const c = grid[iv + 1][iu + 1];
        const d = grid[iv + 1][iu];
        this.addTriangle(a, b, c);
        this.addTriangle(a, c, d);
      }
    }
  }

  /**
   * Fluttering rectangular/tapered masthead pennant ribbon.
   */
  addPennant(mastTop: Vec3, length: number, height: number, col: Vec3) {
    const segs = 5;
    const cols: number[][] = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const x = mastTop[0] - t * length; // Streams aft (-X)
      const h = height * (1 - t * 0.68);
      const yTop = mastTop[1] + h * 0.5;
      const yBot = mastTop[1] - h * 0.5;
      const anim = 2.0 + t; // >= 2.0 tells WGSL shader it's a pennant with distance weight t
      const idxTop = this.addVertex([x, yTop, mastTop[2]], [0, 0, 1], col, 5, anim);
      const idxBot = this.addVertex([x, yBot, mastTop[2]], [0, 0, 1], col, 5, anim);
      cols.push([idxTop, idxBot]);
    }
    for (let i = 0; i < segs; i++) {
      this.addTriangle(cols[i][0], cols[i + 1][0], cols[i + 1][1]);
      this.addTriangle(cols[i][0], cols[i + 1][1], cols[i][1]);
    }
  }

  build(): MeshBuffers {
    return {
      vertexData: new Float32Array(this.verts),
      indices: new Uint32Array(this.idxs),
      vertexCount: this.verts.length / 11,
      indexCount: this.idxs.length,
    };
  }
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function computeNormal(a: Vec3, b: Vec3, c: Vec3): Vec3 {
  return normalize(
    cross(
      [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
    )
  );
}

interface HullStation {
  x: number;
  keelY: number;
  bilgeY: number;
  deckY: number;
  railY: number;
  bilgeHalfW: number;
  deckHalfW: number;
  railHalfW: number;
}

function buildLoftedHull(
  solid: MeshBuilder,
  stations: HullStation[],
  sternOverhang = true,
  paintUpperHull = false
) {
  const hullDark: Vec3 = [0.22, 0.14, 0.09];
  const hullMid: Vec3 = [0.34, 0.21, 0.12];
  const hullPainted: Vec3 = [0.92, 0.90, 0.88];
  const deckTeak: Vec3 = [0.56, 0.39, 0.23];
  const brassTrim: Vec3 = [0.88, 0.68, 0.26];
  const upperMat = paintUpperHull ? 5 : 0;
  const upperCol = paintUpperHull ? hullPainted : hullMid;

  for (let i = 0; i < stations.length - 1; i++) {
    const a = stations[i];
    const b = stations[i + 1];

    // Cross-section points (Starboard +Z and Port -Z)
    const aKeel: Vec3 = [a.x, a.keelY, 0];
    const bKeel: Vec3 = [b.x, b.keelY, 0];

    const aBilgeS: Vec3 = [a.x, a.bilgeY, a.bilgeHalfW];
    const bBilgeS: Vec3 = [b.x, b.bilgeY, b.bilgeHalfW];
    const aBilgeP: Vec3 = [a.x, a.bilgeY, -a.bilgeHalfW];
    const bBilgeP: Vec3 = [b.x, b.bilgeY, -b.bilgeHalfW];

    const aDeckS: Vec3 = [a.x, a.deckY, a.deckHalfW];
    const bDeckS: Vec3 = [b.x, b.deckY, b.deckHalfW];
    const aDeckP: Vec3 = [a.x, a.deckY, -a.deckHalfW];
    const bDeckP: Vec3 = [b.x, b.deckY, -b.deckHalfW];

    const aRailS: Vec3 = [a.x, a.railY, a.railHalfW];
    const bRailS: Vec3 = [b.x, b.railY, b.railHalfW];
    const aRailP: Vec3 = [a.x, a.railY, -a.railHalfW];
    const bRailP: Vec3 = [b.x, b.railY, -b.railHalfW];

    // Starboard side (+Z): outward normal points +Z / -Y
    solid.addFlatQuad(aKeel, bKeel, bBilgeS, aBilgeS, hullDark, 0);
    solid.addFlatQuad(aBilgeS, bBilgeS, bRailS, aRailS, upperCol, upperMat);

    // Port side (-Z): outward normal points -Z / -Y
    solid.addFlatQuad(bKeel, aKeel, aBilgeP, bBilgeP, hullDark, 0);
    solid.addFlatQuad(bBilgeP, aBilgeP, aRailP, bRailP, upperCol, upperMat);

    // Brass sheer rubbing strake along upper rail
    solid.addFlatQuad(
      [a.x, a.railY - 0.025, a.railHalfW + 0.008],
      [b.x, b.railY - 0.025, b.railHalfW + 0.008],
      [b.x, a.railY + 0.015, b.railHalfW + 0.008],
      [a.x, a.railY + 0.015, a.railHalfW + 0.008],
      brassTrim,
      3
    );
    solid.addFlatQuad(
      [b.x, b.railY - 0.025, -b.railHalfW - 0.008],
      [a.x, b.railY - 0.025, -a.railHalfW - 0.008],
      [a.x, a.railY + 0.015, -a.railHalfW - 0.008],
      [b.x, a.railY + 0.015, -b.railHalfW - 0.008],
      brassTrim,
      3
    );

    // Deck planking (+Y)
    solid.addFlatQuad(aDeckP, aDeckS, bDeckS, bDeckP, deckTeak, 1);

    // Inner bulwark walls facing inward
    solid.addFlatQuad(bRailS, aRailS, aDeckS, bDeckS, hullDark, 0);
    solid.addFlatQuad(aRailP, bRailP, bDeckP, aDeckP, hullDark, 0);
  }

  // Transom stern cap (at station 0)
  const s0 = stations[0];
  if (sternOverhang) {
    solid.addFlatTri(
      [s0.x, s0.keelY, 0],
      [s0.x, s0.bilgeY, s0.bilgeHalfW],
      [s0.x, s0.bilgeY, -s0.bilgeHalfW],
      hullDark,
      0
    );
    solid.addFlatQuad(
      [s0.x, s0.bilgeY, -s0.bilgeHalfW],
      [s0.x, s0.bilgeY, s0.bilgeHalfW],
      [s0.x, s0.railY, s0.railHalfW],
      [s0.x, s0.railY, -s0.railHalfW],
      upperCol,
      upperMat
    );
  }
}

function getStationsForType(type: VesselType): HullStation[] {
  if (type === "sloop") {
    return [
      { x: -0.95, keelY: -0.18, bilgeY: 0.04, deckY: 0.24, railY: 0.30, bilgeHalfW: 0.18, deckHalfW: 0.22, railHalfW: 0.24 },
      { x: -0.55, keelY: -0.24, bilgeY: 0.00, deckY: 0.22, railY: 0.29, bilgeHalfW: 0.26, deckHalfW: 0.31, railHalfW: 0.33 },
      { x: 0.00,  keelY: -0.26, bilgeY: -0.02, deckY: 0.21, railY: 0.29, bilgeHalfW: 0.30, deckHalfW: 0.36, railHalfW: 0.38 },
      { x: 0.55,  keelY: -0.22, bilgeY: 0.02, deckY: 0.23, railY: 0.32, bilgeHalfW: 0.21, deckHalfW: 0.27, railHalfW: 0.30 },
      { x: 1.00,  keelY: -0.06, bilgeY: 0.12, deckY: 0.28, railY: 0.37, bilgeHalfW: 0.06, deckHalfW: 0.09, railHalfW: 0.11 },
      { x: 1.22,  keelY: 0.16,  bilgeY: 0.26, deckY: 0.35, railY: 0.42, bilgeHalfW: 0.01, deckHalfW: 0.015, railHalfW: 0.02 },
    ];
  }
  if (type === "schooner") {
    return [
      { x: -1.12, keelY: -0.16, bilgeY: 0.06, deckY: 0.28, railY: 0.36, bilgeHalfW: 0.20, deckHalfW: 0.25, railHalfW: 0.27 },
      { x: -0.72, keelY: -0.26, bilgeY: -0.02, deckY: 0.24, railY: 0.33, bilgeHalfW: 0.30, deckHalfW: 0.36, railHalfW: 0.38 },
      { x: 0.00,  keelY: -0.28, bilgeY: -0.04, deckY: 0.22, railY: 0.32, bilgeHalfW: 0.34, deckHalfW: 0.40, railHalfW: 0.43 },
      { x: 0.65,  keelY: -0.24, bilgeY: 0.00, deckY: 0.25, railY: 0.35, bilgeHalfW: 0.24, deckHalfW: 0.30, railHalfW: 0.33 },
      { x: 1.14,  keelY: -0.06, bilgeY: 0.14, deckY: 0.31, railY: 0.42, bilgeHalfW: 0.07, deckHalfW: 0.10, railHalfW: 0.12 },
      { x: 1.38,  keelY: 0.18,  bilgeY: 0.30, deckY: 0.40, railY: 0.48, bilgeHalfW: 0.01, deckHalfW: 0.015, railHalfW: 0.02 },
    ];
  }
  return [
    { x: -1.25, keelY: -0.14, bilgeY: 0.12, deckY: 0.44, railY: 0.58, bilgeHalfW: 0.24, deckHalfW: 0.30, railHalfW: 0.32 },
    { x: -0.82, keelY: -0.28, bilgeY: -0.02, deckY: 0.34, railY: 0.46, bilgeHalfW: 0.34, deckHalfW: 0.40, railHalfW: 0.42 },
    { x: -0.10, keelY: -0.32, bilgeY: -0.06, deckY: 0.26, railY: 0.38, bilgeHalfW: 0.38, deckHalfW: 0.45, railHalfW: 0.48 },
    { x: 0.62,  keelY: -0.28, bilgeY: -0.02, deckY: 0.28, railY: 0.40, bilgeHalfW: 0.30, deckHalfW: 0.36, railHalfW: 0.39 },
    { x: 1.15,  keelY: -0.08, bilgeY: 0.16, deckY: 0.36, railY: 0.48, bilgeHalfW: 0.11, deckHalfW: 0.15, railHalfW: 0.17 },
    { x: 1.46,  keelY: 0.20,  bilgeY: 0.34, deckY: 0.46, railY: 0.55, bilgeHalfW: 0.02, deckHalfW: 0.025, railHalfW: 0.03 },
  ];
}

export function buildDockStageMeshSet(
  type: VesselType,
  stage: Extract<VesselStatus, "building" | "setting_sail">
): ShipMeshSet {
  const solid = new MeshBuilder();
  const sails = new MeshBuilder();
  const stations = getStationsForType(type);

  const rawOak: Vec3 = [0.68, 0.50, 0.30];
  const darkBeam: Vec3 = [0.42, 0.28, 0.16];
  const sparWood: Vec3 = [0.46, 0.30, 0.16];
  const brassColor: Vec3 = [0.90, 0.70, 0.28];
  const furledCanvas: Vec3 = [0.92, 0.88, 0.79];
  const lanternAmber: Vec3 = [2.4, 1.35, 0.45];
  const cabinWood: Vec3 = [0.40, 0.26, 0.15];

  if (stage === "building") {
    for (let i = 0; i < stations.length - 1; i++) {
      const a = stations[i];
      const b = stations[i + 1];
      solid.addCylinderSegment([a.x, a.keelY, 0], [b.x, b.keelY, 0], 0.044, 0.044, 6, darkBeam, 1);
      solid.addCylinderSegment([a.x, a.railY, a.railHalfW], [b.x, b.railY, b.railHalfW], 0.024, 0.024, 6, rawOak, 1);
      solid.addCylinderSegment([a.x, a.railY, -a.railHalfW], [b.x, b.railY, -b.railHalfW], 0.024, 0.024, 6, rawOak, 1);
    }

    for (const s of stations) {
      solid.addCylinderSegment([s.x, s.keelY, 0], [s.x, s.bilgeY, s.bilgeHalfW], 0.026, 0.022, 6, rawOak, 1);
      solid.addCylinderSegment([s.x, s.bilgeY, s.bilgeHalfW], [s.x, s.railY, s.railHalfW], 0.022, 0.018, 6, rawOak, 1);
      solid.addCylinderSegment([s.x, s.keelY, 0], [s.x, s.bilgeY, -s.bilgeHalfW], 0.026, 0.022, 6, rawOak, 1);
      solid.addCylinderSegment([s.x, s.bilgeY, -s.bilgeHalfW], [s.x, s.railY, -s.railHalfW], 0.022, 0.018, 6, rawOak, 1);
      if (s.railHalfW > 0.14) {
        solid.addCylinderSegment([s.x, s.deckY, -s.deckHalfW], [s.x, s.deckY, s.deckHalfW], 0.020, 0.020, 6, darkBeam, 1);
      }
    }

    const sFirst = stations[0];
    const sLast = stations[stations.length - 1];
    solid.addCylinderSegment([sFirst.x, sFirst.keelY, 0], [sFirst.x, sFirst.railY + 0.08, 0], 0.04, 0.032, 6, darkBeam, 1);
    solid.addCylinderSegment([sLast.x, sLast.keelY, 0], [sLast.x + 0.14, sLast.railY + 0.18, 0], 0.04, 0.026, 6, darkBeam, 1);
    solid.addBox(-0.45, -0.28, 0, 0.18, 0.12, 0.85, darkBeam, 1);
    solid.addBox(0.45, -0.28, 0, 0.18, 0.12, 0.80, darkBeam, 1);

    return { solid: solid.build(), sails: sails.build() };
  }

  buildLoftedHull(solid, stations, true, true);
  solid.addBox(-0.32, 0.30, 0, 0.46, 0.15, 0.32, cabinWood, 1);
  solid.addBox(-0.56, 0.32, 0, 0.04, 0.06, 0.18, lanternAmber, 4);

  if (type === "sloop") {
    solid.addCylinderSegment([0.05, 0.20, 0], [-0.02, 1.88, 0], 0.036, 0.016, 8, sparWood, 0);
    solid.addCylinderSegment([-0.02, 1.88, 0], [-0.02, 1.94, 0], 0.02, 0.006, 6, brassColor, 3);
    solid.addCylinderSegment([0.05, 0.46, 0], [-0.88, 0.43, 0], 0.022, 0.016, 6, sparWood, 0);
    solid.addCylinderSegment([0.02, 0.50, 0], [-0.82, 0.47, 0], 0.055, 0.042, 7, furledCanvas, 2);
  } else if (type === "schooner") {
    solid.addCylinderSegment([0.52, 0.22, 0], [0.46, 1.78, 0], 0.036, 0.016, 8, sparWood, 0);
    solid.addCylinderSegment([-0.18, 0.20, 0], [-0.26, 2.08, 0], 0.040, 0.018, 8, sparWood, 0);
    solid.addCylinderSegment([0.50, 0.48, 0], [-0.08, 0.46, 0], 0.022, 0.016, 6, sparWood, 0);
    solid.addCylinderSegment([-0.20, 0.50, 0], [-1.04, 0.48, 0], 0.024, 0.018, 6, sparWood, 0);
    solid.addCylinderSegment([0.46, 0.52, 0], [-0.04, 0.50, 0], 0.05, 0.04, 7, furledCanvas, 2);
    solid.addCylinderSegment([-0.24, 0.54, 0], [-0.98, 0.52, 0], 0.058, 0.044, 7, furledCanvas, 2);
  } else {
    solid.addCylinderSegment([0.75, 0.26, 0], [0.73, 1.94, 0], 0.038, 0.018, 8, sparWood, 0);
    solid.addCylinderSegment([0.00, 0.22, 0], [-0.03, 2.34, 0], 0.046, 0.020, 8, sparWood, 0);
    solid.addCylinderSegment([-0.75, 0.40, 0], [-0.80, 1.74, 0], 0.032, 0.015, 8, sparWood, 0);
    solid.addCylinderSegment([0.76, 1.24, -0.44], [0.76, 1.24, 0.44], 0.04, 0.04, 6, furledCanvas, 2);
    solid.addCylinderSegment([0.01, 1.44, -0.56], [0.01, 1.44, 0.56], 0.05, 0.05, 6, furledCanvas, 2);
  }

  return { solid: solid.build(), sails: sails.build() };
}

export function buildShipMeshSet(type: VesselType): ShipMeshSet {
  const solid = new MeshBuilder();
  const sails = new MeshBuilder();

  const sparWood: Vec3 = [0.46, 0.30, 0.16];
  const ropeColor: Vec3 = [0.28, 0.22, 0.16];
  const brassColor: Vec3 = [0.90, 0.70, 0.28];
  const sailCream: Vec3 = [0.96, 0.92, 0.84];
  const lanternAmber: Vec3 = [2.4, 1.35, 0.45];
  const cabinWood: Vec3 = [0.40, 0.26, 0.15];

  if (type === "sloop") {
    // Sleek Nordic cutter/sloop
    const stations: HullStation[] = [
      { x: -0.95, keelY: -0.18, bilgeY: 0.04, deckY: 0.24, railY: 0.30, bilgeHalfW: 0.18, deckHalfW: 0.22, railHalfW: 0.24 },
      { x: -0.55, keelY: -0.24, bilgeY: 0.00, deckY: 0.22, railY: 0.29, bilgeHalfW: 0.26, deckHalfW: 0.31, railHalfW: 0.33 },
      { x: 0.00,  keelY: -0.26, bilgeY: -0.02, deckY: 0.21, railY: 0.29, bilgeHalfW: 0.30, deckHalfW: 0.36, railHalfW: 0.38 },
      { x: 0.55,  keelY: -0.22, bilgeY: 0.02, deckY: 0.23, railY: 0.32, bilgeHalfW: 0.21, deckHalfW: 0.27, railHalfW: 0.30 },
      { x: 1.00,  keelY: -0.06, bilgeY: 0.12, deckY: 0.28, railY: 0.37, bilgeHalfW: 0.06, deckHalfW: 0.09, railHalfW: 0.11 },
      { x: 1.22,  keelY: 0.16,  bilgeY: 0.26, deckY: 0.35, railY: 0.42, bilgeHalfW: 0.01, deckHalfW: 0.015, railHalfW: 0.02 },
    ];
    buildLoftedHull(solid, stations, true, true);

    // Keel ballast fin
    solid.addBox(-0.1, -0.34, 0, 0.72, 0.24, 0.04, [0.16, 0.11, 0.08], 0);
    // Low deckhouse & stern helm
    solid.addBox(-0.35, 0.28, 0, 0.45, 0.12, 0.28, cabinWood, 1);
    solid.addBox(-0.58, 0.30, 0, 0.05, 0.05, 0.08, lanternAmber, 4);
    // Bowsprit
    solid.addCylinderSegment([0.92, 0.34, 0], [1.62, 0.49, 0], 0.028, 0.014, 7, sparWood, 0);
    // Main mast
    solid.addCylinderSegment([0.05, 0.20, 0], [-0.02, 1.92, 0], 0.036, 0.016, 8, sparWood, 0);
    solid.addCylinderSegment([-0.02, 1.92, 0], [-0.02, 1.98, 0], 0.02, 0.006, 6, brassColor, 3);
    // Boom & Gaff
    solid.addCylinderSegment([0.05, 0.45, 0], [-0.88, 0.42, 0], 0.022, 0.016, 6, sparWood, 0);
    solid.addCylinderSegment([0.01, 1.56, 0], [-0.72, 1.75, 0], 0.018, 0.012, 6, sparWood, 0);
    // Standing stays
    solid.addCylinderSegment([-0.01, 1.88, 0], [1.56, 0.48, 0], 0.007, 0.007, 4, ropeColor, 0);
    solid.addCylinderSegment([0.01, 1.72, 0], [-0.90, 0.30, 0], 0.006, 0.006, 4, ropeColor, 0);
    solid.addCylinderSegment([0.01, 1.68, 0], [-0.04, 0.28, 0.36], 0.006, 0.006, 4, ropeColor, 0);
    solid.addCylinderSegment([0.01, 1.68, 0], [-0.04, 0.28, -0.36], 0.006, 0.006, 4, ropeColor, 0);

    // Main gaff sail + Jib
    sails.addCurvedSail(
      [0.01, 1.55, 0],
      [-0.70, 1.74, 0],
      [-0.86, 0.44, 0],
      [0.05, 0.46, 0],
      [0.0, 0.0, 0.16],
      sailCream,
      2,
      1.0
    );
    sails.addTriSail(
      [0.0, 1.84, 0],
      [1.48, 0.48, 0],
      [0.18, 0.44, 0.06],
      [0.0, 0.0, 0.14],
      sailCream,
      2,
      1.0
    );
    sails.addPennant([-0.02, 1.94, 0], 0.36, 0.09, [0.16, 0.85, 0.58]);
  } else if (type === "schooner") {
    // Classic twin-masted Nordic schooner
    const stations: HullStation[] = [
      { x: -1.12, keelY: -0.16, bilgeY: 0.06, deckY: 0.28, railY: 0.36, bilgeHalfW: 0.20, deckHalfW: 0.25, railHalfW: 0.27 },
      { x: -0.72, keelY: -0.26, bilgeY: -0.02, deckY: 0.24, railY: 0.33, bilgeHalfW: 0.30, deckHalfW: 0.36, railHalfW: 0.38 },
      { x: 0.00,  keelY: -0.28, bilgeY: -0.04, deckY: 0.22, railY: 0.32, bilgeHalfW: 0.34, deckHalfW: 0.40, railHalfW: 0.43 },
      { x: 0.65,  keelY: -0.24, bilgeY: 0.00, deckY: 0.25, railY: 0.35, bilgeHalfW: 0.24, deckHalfW: 0.30, railHalfW: 0.33 },
      { x: 1.14,  keelY: -0.06, bilgeY: 0.14, deckY: 0.31, railY: 0.42, bilgeHalfW: 0.07, deckHalfW: 0.10, railHalfW: 0.12 },
      { x: 1.38,  keelY: 0.18,  bilgeY: 0.30, deckY: 0.40, railY: 0.48, bilgeHalfW: 0.01, deckHalfW: 0.015, railHalfW: 0.02 },
    ];
    buildLoftedHull(solid, stations, true, true);

    // Raised stern deckhouse & warm windows
    solid.addBox(-0.68, 0.33, 0, 0.56, 0.18, 0.38, cabinWood, 1);
    solid.addBox(-0.97, 0.34, 0, 0.04, 0.07, 0.22, lanternAmber, 4);
    solid.addBox(-0.68, 0.35, 0.20, 0.32, 0.05, 0.02, lanternAmber, 4);
    solid.addBox(-0.68, 0.35, -0.20, 0.32, 0.05, 0.02, lanternAmber, 4);
    // Forward deck hatch
    solid.addBox(0.28, 0.26, 0, 0.34, 0.08, 0.26, cabinWood, 1);

    // Bowsprit
    solid.addCylinderSegment([1.05, 0.40, 0], [1.86, 0.58, 0], 0.032, 0.015, 7, sparWood, 0);

    // Foremast
    solid.addCylinderSegment([0.52, 0.22, 0], [0.46, 1.82, 0], 0.036, 0.016, 8, sparWood, 0);
    solid.addCylinderSegment([0.46, 1.82, 0], [0.46, 1.88, 0], 0.02, 0.006, 6, brassColor, 3);
    // Mainmast (taller)
    solid.addCylinderSegment([-0.18, 0.20, 0], [-0.26, 2.12, 0], 0.040, 0.018, 8, sparWood, 0);
    solid.addCylinderSegment([-0.26, 2.12, 0], [-0.26, 2.19, 0], 0.022, 0.006, 6, brassColor, 3);

    // Fore & Main booms + gaffs
    solid.addCylinderSegment([0.50, 0.48, 0], [-0.08, 0.46, 0], 0.022, 0.016, 6, sparWood, 0);
    solid.addCylinderSegment([0.47, 1.48, 0], [-0.02, 1.66, 0], 0.018, 0.012, 6, sparWood, 0);
    solid.addCylinderSegment([-0.20, 0.50, 0], [-1.05, 0.48, 0], 0.024, 0.018, 6, sparWood, 0);
    solid.addCylinderSegment([-0.24, 1.68, 0], [-0.94, 1.90, 0], 0.019, 0.013, 6, sparWood, 0);

    // Rigging stays
    solid.addCylinderSegment([0.47, 1.78, 0], [1.80, 0.57, 0], 0.007, 0.007, 4, ropeColor, 0);
    solid.addCylinderSegment([-0.25, 2.04, 0], [0.48, 1.56, 0], 0.007, 0.007, 4, ropeColor, 0);
    solid.addCylinderSegment([-0.25, 2.04, 0], [-1.06, 0.36, 0], 0.007, 0.007, 4, ropeColor, 0);

    // Sails: Fore gaff + Main gaff + Staysail + Outer Jib
    sails.addCurvedSail(
      [0.47, 1.47, 0], [-0.01, 1.65, 0], [-0.07, 0.48, 0], [0.50, 0.49, 0],
      [0.0, 0.0, 0.14], sailCream, 2, 1.0
    );
    sails.addCurvedSail(
      [-0.24, 1.67, 0], [-0.92, 1.88, 0], [-1.03, 0.50, 0], [-0.20, 0.51, 0],
      [0.0, 0.0, 0.17], sailCream, 2, 1.0
    );
    sails.addTriSail([0.47, 1.62, 0], [1.45, 0.50, 0], [0.58, 0.48, 0.04], [0.0, 0.0, 0.11], sailCream, 2, 1.0);
    sails.addTriSail([0.47, 1.78, 0], [1.80, 0.57, 0], [1.02, 0.49, 0.04], [0.0, 0.0, 0.12], sailCream, 2, 1.0);
    sails.addPennant([-0.26, 2.15, 0], 0.42, 0.10, [0.16, 0.85, 0.58]);
    sails.addPennant([0.46, 1.84, 0], 0.28, 0.07, [0.22, 0.72, 0.96]);
  } else {
    // Grand three-masted Galleon flagship
    const stations: HullStation[] = [
      { x: -1.25, keelY: -0.14, bilgeY: 0.12, deckY: 0.44, railY: 0.58, bilgeHalfW: 0.24, deckHalfW: 0.30, railHalfW: 0.32 },
      { x: -0.82, keelY: -0.28, bilgeY: -0.02, deckY: 0.34, railY: 0.46, bilgeHalfW: 0.34, deckHalfW: 0.40, railHalfW: 0.42 },
      { x: -0.10, keelY: -0.32, bilgeY: -0.06, deckY: 0.26, railY: 0.38, bilgeHalfW: 0.38, deckHalfW: 0.45, railHalfW: 0.48 },
      { x: 0.62,  keelY: -0.28, bilgeY: -0.02, deckY: 0.28, railY: 0.40, bilgeHalfW: 0.30, deckHalfW: 0.36, railHalfW: 0.39 },
      { x: 1.15,  keelY: -0.08, bilgeY: 0.16, deckY: 0.36, railY: 0.48, bilgeHalfW: 0.11, deckHalfW: 0.15, railHalfW: 0.17 },
      { x: 1.46,  keelY: 0.20,  bilgeY: 0.34, deckY: 0.46, railY: 0.55, bilgeHalfW: 0.02, deckHalfW: 0.025, railHalfW: 0.03 },
    ];
    buildLoftedHull(solid, stations, true, true);

    // Stern gallery castle & glowing lantern bank
    solid.addBox(-0.92, 0.48, 0, 0.62, 0.22, 0.48, cabinWood, 1);
    solid.addBox(-1.24, 0.47, 0, 0.04, 0.10, 0.36, lanternAmber, 4);
    solid.addBox(-1.26, 0.65, 0, 0.07, 0.10, 0.07, lanternAmber, 4); // Stern pooplight
    // Forecastle deck
    solid.addBox(0.95, 0.40, 0, 0.42, 0.14, 0.30, cabinWood, 1);
    // Bowsprit
    solid.addCylinderSegment([1.15, 0.46, 0], [2.05, 0.72, 0], 0.038, 0.018, 7, sparWood, 0);

    // 3 Masts: Fore, Main, Mizzen
    solid.addCylinderSegment([0.75, 0.26, 0], [0.73, 1.98, 0], 0.038, 0.018, 8, sparWood, 0);
    solid.addCylinderSegment([0.00, 0.22, 0], [-0.03, 2.38, 0], 0.046, 0.020, 8, sparWood, 0);
    solid.addCylinderSegment([-0.75, 0.40, 0], [-0.80, 1.78, 0], 0.032, 0.015, 8, sparWood, 0);

    // Crow's nests on Fore & Main
    solid.addCylinderSegment([0.74, 1.38, 0], [0.74, 1.44, 0], 0.09, 0.11, 8, cabinWood, 1);
    solid.addCylinderSegment([-0.02, 1.62, 0], [-0.02, 1.68, 0], 0.11, 0.13, 8, cabinWood, 1);

    // Horizontal Yards (spanning along Z)
    solid.addCylinderSegment([0.76, 1.24, -0.48], [0.76, 1.24, 0.48], 0.02, 0.02, 6, sparWood, 0);
    solid.addCylinderSegment([0.75, 1.76, -0.34], [0.75, 1.76, 0.34], 0.016, 0.016, 6, sparWood, 0);
    solid.addCylinderSegment([0.01, 1.44, -0.60], [0.01, 1.44, 0.60], 0.024, 0.024, 6, sparWood, 0);
    solid.addCylinderSegment([-0.01, 2.02, -0.44], [-0.01, 2.02, 0.44], 0.018, 0.018, 6, sparWood, 0);
    solid.addCylinderSegment([-0.02, 2.28, -0.26], [-0.02, 2.28, 0.26], 0.014, 0.014, 6, sparWood, 0);

    // Mizzen gaff & boom
    solid.addCylinderSegment([-0.78, 0.68, 0], [-1.32, 0.66, 0], 0.020, 0.014, 6, sparWood, 0);
    solid.addCylinderSegment([-0.79, 1.46, 0], [-1.26, 1.66, 0], 0.016, 0.012, 6, sparWood, 0);

    // Standing rigging
    solid.addCylinderSegment([0.73, 1.94, 0], [1.98, 0.70, 0], 0.008, 0.008, 4, ropeColor, 0);
    solid.addCylinderSegment([-0.02, 2.32, 0], [0.74, 1.65, 0], 0.008, 0.008, 4, ropeColor, 0);
    solid.addCylinderSegment([-0.80, 1.74, 0], [-0.02, 1.70, 0], 0.007, 0.007, 4, ropeColor, 0);

    // Square sails (bellied forward +X)
    sails.addCurvedSail(
      [0.77, 1.24, -0.46], [0.77, 1.24, 0.46], [0.77, 0.56, 0.44], [0.77, 0.56, -0.44],
      [0.16, 0.0, 0.0], sailCream, 2, 1.0
    );
    sails.addCurvedSail(
      [0.76, 1.76, -0.32], [0.76, 1.76, 0.32], [0.76, 1.32, 0.38], [0.76, 1.32, -0.38],
      [0.12, 0.0, 0.0], sailCream, 2, 1.0
    );
    sails.addCurvedSail(
      [0.02, 1.44, -0.58], [0.02, 1.44, 0.58], [0.02, 0.56, 0.54], [0.02, 0.56, -0.54],
      [0.20, 0.0, 0.0], sailCream, 2, 1.0
    );
    sails.addCurvedSail(
      [0.00, 2.02, -0.42], [0.00, 2.02, 0.42], [0.00, 1.50, 0.48], [0.00, 1.50, -0.48],
      [0.15, 0.0, 0.0], sailCream, 2, 1.0
    );
    sails.addCurvedSail(
      [-0.01, 2.28, -0.24], [-0.01, 2.28, 0.24], [-0.01, 2.06, 0.30], [-0.01, 2.06, -0.30],
      [0.09, 0.0, 0.0], sailCream, 2, 1.0
    );
    // Mizzen gaff + jib
    sails.addCurvedSail(
      [-0.79, 1.45, 0], [-1.25, 1.65, 0], [-1.30, 0.68, 0], [-0.78, 0.69, 0],
      [0.0, 0.0, 0.12], sailCream, 2, 1.0
    );
    sails.addTriSail([0.74, 1.92, 0], [1.96, 0.70, 0], [1.14, 0.50, 0.05], [0.0, 0.0, 0.14], sailCream, 2, 1.0);

    // Pennants
    sails.addPennant([-0.03, 2.36, 0], 0.48, 0.12, [0.90, 0.68, 0.24]);
    sails.addPennant([0.73, 1.96, 0], 0.34, 0.09, [0.16, 0.85, 0.58]);
  }

  return {
    solid: solid.build(),
    sails: sails.build(),
  };
}

export type ArchipelagoVariant =
  | "fishing_cove"
  | "lighthouse_skerry"
  | "outer_reef"
  | "fishing_boat";

function addGraniteDome(
  solid: MeshBuilder,
  cx: number,
  cz: number,
  rx: number,
  rz: number,
  peakH: number,
  seed: number,
  graniteWarm: Vec3,
  graniteWet: Vec3
) {
  const rings = 7;
  const segs = 16;
  const grid: number[][] = [];

  for (let ir = 0; ir <= rings; ir++) {
    const rFrac = ir / rings;
    const row: number[] = [];
    for (let is = 0; is <= segs; is++) {
      const a = (is / segs) * Math.PI * 2;
      const lobe =
        1.0 +
        0.18 * Math.sin(a * 2 + seed) +
        0.11 * Math.cos(a * 3 - seed * 1.3) +
        0.06 * Math.sin(a * 5 + seed * 0.7);
      const radiusScale = rFrac * lobe;
      const px = cx + Math.cos(a) * rx * radiusScale;
      const pz = cz + Math.sin(a) * rz * radiusScale;

      // Glaciated Bohuslän/Stockholm whaleback profile dipping cleanly below water
      const bell = Math.cos(rFrac * Math.PI * 0.5);
      const rockRidge = 0.08 * Math.sin(a * 3 + rFrac * 4 + seed) * rFrac * (1 - rFrac * 0.5);
      const py = -0.35 + (peakH + 0.35) * Math.pow(Math.max(bell, 0), 1.35) + rockRidge;

      const matType = py < 0.25 ? 0 : 1;
      const col = py < 0.25 ? graniteWet : graniteWarm;
      const nx = Math.cos(a) * rFrac * 0.6;
      const nz = Math.sin(a) * rFrac * 0.6;
      const ny = Math.max(0.25, 1.0 - rFrac * 0.75);
      const n = normalize([nx, ny, nz]);
      row.push(solid.addVertex([px, py, pz], n, col, matType, 0));
    }
    grid.push(row);
  }

  for (let ir = 0; ir < rings; ir++) {
    for (let is = 0; is < segs; is++) {
      const a = grid[ir][is];
      const b = grid[ir + 1][is];
      const c = grid[ir + 1][is + 1];
      const d = grid[ir][is + 1];
      solid.addTriangle(a, b, c);
      solid.addTriangle(a, c, d);
    }
  }
}

function addSjobod(
  solid: MeshBuilder,
  cx: number,
  cy: number,
  cz: number,
  rotY: number,
  w: number,
  h: number,
  d: number
) {
  const faluRed: Vec3 = [0.66, 0.17, 0.10];
  const whiteTrim: Vec3 = [0.95, 0.94, 0.90];
  const slateRoof: Vec3 = [0.16, 0.18, 0.21];
  const warmPane: Vec3 = [2.1, 1.25, 0.45];
  const timberDoor: Vec3 = [0.28, 0.18, 0.11];

  const c = Math.cos(rotY);
  const s = Math.sin(rotY);
  const p = (lx: number, ly: number, lz: number): Vec3 => [
    cx + lx * c + lz * s,
    cy + ly,
    cz - lx * s + lz * c,
  ];

  const hw = w * 0.5;
  const hd = d * 0.5;
  const ridgeH = h * 0.46;

  // Falu red walls
  solid.addFlatQuad(p(-hw, 0, hd), p(hw, 0, hd), p(hw, h, hd), p(-hw, h, hd), faluRed, 5);
  solid.addFlatQuad(p(hw, 0, -hd), p(-hw, 0, -hd), p(-hw, h, -hd), p(hw, h, -hd), faluRed, 5);
  solid.addFlatQuad(p(hw, 0, hd), p(hw, 0, -hd), p(hw, h, -hd), p(hw, h, hd), faluRed, 5);
  solid.addFlatQuad(p(-hw, 0, -hd), p(-hw, 0, hd), p(-hw, h, hd), p(-hw, h, -hd), faluRed, 5);

  // Gable triangles + pitched dark slate roof
  solid.addFlatTri(p(-hw, h, hd), p(hw, h, hd), p(0, h + ridgeH, hd), faluRed, 5);
  solid.addFlatTri(p(hw, h, -hd), p(-hw, h, -hd), p(0, h + ridgeH, -hd), faluRed, 5);
  const over = 0.05;
  solid.addFlatQuad(
    p(-hw - over, h - 0.02, hd + over),
    p(0, h + ridgeH, hd + over),
    p(0, h + ridgeH, -hd - over),
    p(-hw - over, h - 0.02, -hd - over),
    slateRoof,
    0
  );
  solid.addFlatQuad(
    p(0, h + ridgeH, hd + over),
    p(hw + over, h - 0.02, hd + over),
    p(hw + over, h - 0.02, -hd - over),
    p(0, h + ridgeH, -hd - over),
    slateRoof,
    0
  );

  // Crisp Swedish white corner boards (knutar) + window & timber gable door
  const trimW = 0.045;
  const corners: readonly [number, number][] = [
    [-hw, hd],
    [hw, hd],
    [hw, -hd],
    [-hw, -hd],
  ];
  for (const [kx, kz] of corners) {
    solid.addFlatQuad(
      p(kx - trimW, 0, kz + 0.008),
      p(kx + trimW, 0, kz + 0.008),
      p(kx + trimW, h, kz + 0.008),
      p(kx - trimW, h, kz + 0.008),
      whiteTrim,
      2
    );
  }
  solid.addFlatQuad(
    p(-hw * 0.32, 0.02, hd + 0.01),
    p(hw * 0.32, 0.02, hd + 0.01),
    p(hw * 0.32, h * 0.62, hd + 0.01),
    p(-hw * 0.32, h * 0.62, hd + 0.01),
    timberDoor,
    1
  );
  // Glowing small window pane in gable loft & side
  solid.addFlatQuad(
    p(-hw * 0.18, h * 0.78, hd + 0.012),
    p(hw * 0.18, h * 0.78, hd + 0.012),
    p(hw * 0.18, h * 1.02, hd + 0.012),
    p(-hw * 0.18, h * 1.02, hd + 0.012),
    warmPane,
    4
  );
}

function addCoastalPine(solid: MeshBuilder, cx: number, cy: number, cz: number, scale: number) {
  const bark: Vec3 = [0.34, 0.21, 0.12];
  const pineDeep: Vec3 = [0.10, 0.22, 0.14];
  const pineLit: Vec3 = [0.15, 0.31, 0.19];

  solid.addCylinderSegment(
    [cx, cy - 0.05, cz],
    [cx + 0.05 * scale, cy + 0.52 * scale, cz],
    0.045 * scale,
    0.025 * scale,
    6,
    bark,
    1
  );
  const tiers = [
    { y: 0.42, r: 0.24, h: 0.28, col: pineDeep },
    { y: 0.62, r: 0.19, h: 0.25, col: pineLit },
    { y: 0.79, r: 0.13, h: 0.20, col: pineLit },
  ];
  for (const t of tiers) {
    solid.addCylinderSegment(
      [cx + 0.04 * scale, cy + t.y * scale, cz],
      [cx + 0.05 * scale, cy + (t.y + t.h) * scale, cz],
      t.r * scale,
      0.01,
      7,
      t.col,
      1
    );
  }
}

export function buildArchipelagoMeshSet(variant: ArchipelagoVariant): ShipMeshSet {
  const solid = new MeshBuilder();
  const sails = new MeshBuilder();

  const graniteWarm: Vec3 = [0.64, 0.56, 0.52];
  const graniteWet: Vec3 = [0.34, 0.32, 0.33];
  const dockTimber: Vec3 = [0.42, 0.29, 0.18];
  const buoyOrange: Vec3 = [0.88, 0.32, 0.11];
  const faluRed: Vec3 = [0.66, 0.17, 0.10];
  const whiteWash: Vec3 = [0.95, 0.94, 0.90];
  const brassGold: Vec3 = [0.85, 0.65, 0.25];
  const copperDome: Vec3 = [0.16, 0.44, 0.38];
  const beaconGlow: Vec3 = [2.9, 1.85, 0.72];

  if (variant === "fishing_cove") {
    // Glaciated Bohuslän granite main skerry + leeward cobble outcrop
    addGraniteDome(solid, 0, 0, 2.25, 1.65, 1.15, 0.8, graniteWarm, graniteWet);
    addGraniteDome(solid, -1.35, 0.55, 1.05, 0.85, 0.62, 2.1, graniteWarm, graniteWet);
    addGraniteDome(solid, 1.45, -0.45, 0.95, 0.80, 0.52, 3.4, graniteWarm, graniteWet);

    // Classic red Falu sjöbodar nestled near shore
    addSjobod(solid, 0.65, 0.22, 0.72, -0.25, 0.68, 0.44, 0.76);
    addSjobod(solid, -0.15, 0.26, 0.86, -0.10, 0.58, 0.40, 0.66);

    // Wooden pier jutting into deep cove water with timber pilings
    solid.addBox(0.38, 0.22, 1.42, 1.42, 0.06, 0.52, dockTimber, 1);
    for (const px of [-0.22, 0.38, 0.98]) {
      for (const pz of [1.22, 1.62]) {
        solid.addCylinderSegment([px, -0.25, pz], [px, 0.24, pz], 0.032, 0.028, 6, dockTimber, 0);
      }
    }
    // Hanging warm jetty lantern & orange lobster-pot buoys (hummerkulor)
    solid.addCylinderSegment([1.02, 0.24, 1.62], [1.02, 0.60, 1.62], 0.02, 0.014, 6, dockTimber, 0);
    solid.addBox(1.02, 0.58, 1.62, 0.07, 0.08, 0.07, [2.2, 1.4, 0.55], 4);
    solid.addBox(1.25, 0.14, 1.72, 0.12, 0.09, 0.12, buoyOrange, 5);
    solid.addBox(-0.36, 0.14, 1.76, 0.11, 0.08, 0.11, buoyOrange, 5);

    // Wind-sculpted coastal pines along granite ridge
    addCoastalPine(solid, -0.68, 0.86, -0.12, 1.12);
    addCoastalPine(solid, -1.18, 0.52, 0.25, 0.88);
    addCoastalPine(solid, 0.18, 0.96, -0.34, 0.96);
  } else if (variant === "lighthouse_skerry") {
    // Stepped outer rocky granite skerry
    addGraniteDome(solid, 0, 0, 1.75, 1.45, 0.88, 1.5, graniteWarm, graniteWet);
    addGraniteDome(solid, -1.1, -0.25, 0.82, 0.68, 0.44, 4.2, graniteWarm, graniteWet);

    // Swedish Coastal Lighthouse ("Fyr") — granite base, white tower, Falu band, rotating beacon
    solid.addCylinderSegment([0.1, 0.55, 0.05], [0.1, 0.95, 0.05], 0.34, 0.30, 10, graniteWarm, 1);
    solid.addCylinderSegment([0.1, 0.95, 0.05], [0.1, 1.75, 0.05], 0.28, 0.22, 12, whiteWash, 2);
    solid.addCylinderSegment([0.1, 1.75, 0.05], [0.1, 2.02, 0.05], 0.22, 0.20, 12, faluRed, 5);
    solid.addCylinderSegment([0.1, 2.02, 0.05], [0.1, 2.16, 0.05], 0.20, 0.19, 12, whiteWash, 2);
    // Iron watch gallery ring
    solid.addCylinderSegment([0.1, 2.16, 0.05], [0.1, 2.22, 0.05], 0.27, 0.27, 12, [0.12, 0.14, 0.16], 0);
    // Glowing animated lighthouse lantern lens (animMask=1.0 triggers Fyrkaraktär pulse)
    solid.addCylinderSegment([0.1, 2.22, 0.05], [0.1, 2.48, 0.05], 0.16, 0.16, 10, beaconGlow, 4);
    // Re-tag beacon vertices with animMask = 1.0 by drawing dedicated prism with matType 4 & animMask 1.0:
    solid.addFlatQuad([0.26, 2.22, -0.08], [0.26, 2.22, 0.18], [0.26, 2.48, 0.18], [0.26, 2.48, -0.08], beaconGlow, 4, 1.0);
    solid.addFlatQuad([-0.06, 2.22, 0.21], [0.26, 2.22, 0.21], [0.26, 2.48, 0.21], [-0.06, 2.48, 0.21], beaconGlow, 4, 1.0);
    // Copper cupola & spire
    solid.addCylinderSegment([0.1, 2.48, 0.05], [0.1, 2.68, 0.05], 0.21, 0.02, 12, copperDome, 3);
    solid.addCylinderSegment([0.1, 2.68, 0.05], [0.1, 2.84, 0.05], 0.018, 0.005, 6, brassGold, 3);

    // Adjacent pilot boathouse ("Lotsstuga")
    addSjobod(solid, -0.58, 0.44, 0.22, 0.35, 0.56, 0.36, 0.62);
    addCoastalPine(solid, -0.96, 0.42, -0.20, 0.72);
  } else if (variant === "outer_reef") {
    // Low horizon archipelago silhouette with pine ridge and red wooden daymark (båk)
    addGraniteDome(solid, 0, 0, 2.6, 1.2, 0.72, 2.9, graniteWarm, graniteWet);
    addGraniteDome(solid, 1.6, 0.2, 1.2, 0.75, 0.48, 5.1, graniteWarm, graniteWet);
    addCoastalPine(solid, -0.6, 0.56, 0.1, 0.95);
    addCoastalPine(solid, 0.05, 0.64, -0.1, 1.05);
    addCoastalPine(solid, 0.55, 0.54, 0.15, 0.85);
    // Traditional archipelago red daymark beacon ("Båk")
    solid.addCylinderSegment([1.35, 0.42, 0.1], [1.35, 0.92, 0.1], 0.16, 0.06, 6, faluRed, 5);
  } else {
    // Moored Nordic Wooden Fiskesnipa / Fishing Cutter
    const stations: HullStation[] = [
      { x: -0.78, keelY: -0.14, bilgeY: 0.05, deckY: 0.24, railY: 0.30, bilgeHalfW: 0.16, deckHalfW: 0.21, railHalfW: 0.23 },
      { x: -0.35, keelY: -0.20, bilgeY: 0.00, deckY: 0.22, railY: 0.28, bilgeHalfW: 0.25, deckHalfW: 0.31, railHalfW: 0.33 },
      { x: 0.15,  keelY: -0.20, bilgeY: 0.00, deckY: 0.23, railY: 0.30, bilgeHalfW: 0.24, deckHalfW: 0.30, railHalfW: 0.32 },
      { x: 0.62,  keelY: -0.06, bilgeY: 0.12, deckY: 0.28, railY: 0.36, bilgeHalfW: 0.10, deckHalfW: 0.14, railHalfW: 0.16 },
      { x: 0.84,  keelY: 0.16,  bilgeY: 0.26, deckY: 0.35, railY: 0.42, bilgeHalfW: 0.015, deckHalfW: 0.02, railHalfW: 0.025 },
    ];
    buildLoftedHull(solid, stations, false);
    // Painted Falu & cream wheelhouse cabin
    solid.addBox(-0.18, 0.34, 0, 0.46, 0.24, 0.34, faluRed, 5);
    solid.addBox(-0.18, 0.47, 0, 0.50, 0.04, 0.38, whiteWash, 2);
    solid.addBox(0.06, 0.38, 0, 0.03, 0.10, 0.22, [2.1, 1.3, 0.5], 4);
    // Fishing mast & derrick boom
    solid.addCylinderSegment([0.22, 0.24, 0], [0.20, 1.05, 0], 0.028, 0.016, 7, dockTimber, 0);
    solid.addCylinderSegment([0.20, 0.56, 0], [-0.42, 0.82, 0.04], 0.016, 0.012, 6, dockTimber, 0);
    solid.addBox(0.20, 1.02, 0, 0.05, 0.06, 0.05, beaconGlow, 4);
    sails.addPennant([0.20, 1.02, 0], 0.22, 0.06, buoyOrange);
  }

  return {
    solid: solid.build(),
    sails: sails.build(),
  };
}
