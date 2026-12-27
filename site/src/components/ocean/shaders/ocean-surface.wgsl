// Sea surface: FFT swell on a camera-centred grid, fine ripples, clear shallows, shore foam, wakes, launch splash and winter ice.

import { dayAmount, nightAmount, skyColor } from "./sky.wgsl";
import { fbm, hash31, vnoise, vnoised } from "./noise.wgsl";

override GRID: u32 = 336u;
const NU: u32 = 256u;
const REACH: f32 = 900.0;

struct Ocean {
  viewProj: mat4x4f,
  camPos: vec3f,
  worldSize: f32,
  sunDir: vec3f,
  patchSize: f32,
  heightScale: f32,
  choppyScale: f32,
  foamScale: f32,
  time: f32,
  // x: snow, y: ice, z: summer green, w: autumn
  season: vec4f,
  // x, z, seconds since impact, strength
  splash: vec4f,
  // x, z, heading, half length in metres (0 = unused)
  wakes: array<vec4f, 8>,
}

const RES: i32 = 512;
const ORIGIN = vec2f(-150.0, -170.0);
const EXTENT: f32 = 300.0;

@group(0) @binding(0) var<uniform> u: Ocean;
@group(0) @binding(1) var disp: texture_2d<f32>;
@group(0) @binding(2) var dispSamp: sampler;
@group(0) @binding(3) var<storage, read> ground: array<vec2f>;

// x: ground height, y: top of the shadow there
fn groundAt(p: vec2f) -> vec2f {
  let g = (p - ORIGIN) / EXTENT * f32(RES) - 0.5;
  let i = vec2i(floor(g));
  if (i.x < 0 || i.y < 0 || i.x >= RES - 1 || i.y >= RES - 1) { return vec2f(-9.0, -99.0); }
  let f = fract(g);
  let o = i.y * RES + i.x;
  return mix(mix(ground[o], ground[o + 1], f.x), mix(ground[o + RES], ground[o + RES + 1], f.x), f.y);
}

fn sunShadow(p: vec3f, sun: vec3f) -> f32 {
  return smoothstep(-0.55, 0.55, p.y - groundAt(p.xz).y);
}

fn sampleDisp(uv: vec2f) -> vec3f {
  return textureSampleLevel(disp, dispSamp, uv, 0.0).xyz;
}

fn shelter(p: vec2f) -> f32 {
  return mix(0.22, 1.0, smoothstep(0.4, 7.0, -groundAt(p).x));
}

struct VOut {
  @builtin(position) clip: vec4f,
  @location(0) world: vec3f,
  @location(1) rest: vec2f,
}

@vertex fn vs_main(@builtin(vertex_index) vi: u32) -> VOut {
  let cell = vi / 6u;
  let corner = vi % 6u;
  var offs = array<vec2u, 6>(
    vec2u(0u, 0u), vec2u(1u, 0u), vec2u(0u, 1u),
    vec2u(0u, 1u), vec2u(1u, 0u), vec2u(1u, 1u),
  );
  let o = offs[corner];
  // Cells are about 0.4 m under the camera and grow towards the horizon
  let g = vec2f(f32(cell % GRID + o.x), f32(cell / GRID + o.y)) / f32(GRID) * 2.0 - 1.0;
  let base = u.camPos.xz + REACH * (g * 0.10 + g * g * g * 0.90);

  let amp = shelter(base);
  let d = sampleDisp(base / u.patchSize);
  var world = vec3f(base.x + d.x * u.choppyScale * amp, d.y * u.heightScale * amp, base.y + d.z * u.choppyScale * amp);

  let ring = length(base - u.splash.xy);
  let front = u.splash.z * 7.5;
  world.y += u.splash.w * 1.1 * exp(-pow((ring - front) / 1.9, 2.0)) * exp(-u.splash.z * 0.75) * step(0.0, u.splash.z) * smoothstep(5.0, 11.0, ring);

  var out: VOut;
  out.clip = u.viewProj * vec4f(world, 1.0);
  out.world = world;
  out.rest = base;
  return out;
}

// Slope of three sizes of ripple. Sizes that would be smaller than a pixel are skipped, not just hidden.
fn rippleSlope(p: vec2f, t: f32, keep: vec3f) -> vec2f {
  var s = vnoised(vec3f(p * 0.95 + vec2f(t * 0.55, t * 0.22), t * 0.35)).xy * 0.95 * 0.55 * keep.x;
  if (keep.y > 0.0) { s += vnoised(vec3f(p * 2.6 - vec2f(t * 0.50, -t * 0.75), t * 0.6 + 9.0)).xy * 2.6 * 0.27 * keep.y; }
  if (keep.z > 0.0) { s += vnoised(vec3f(p * 6.4 + vec2f(-t * 0.9, t * 0.6), t * 0.9 + 21.0)).xy * 6.4 * 0.13 * keep.z; }
  return s;
}

// Foam as (amount, how much of it stays between the holes in the lace)
fn stronger(a: vec2f, b: vec2f) -> vec2f {
  return select(a, b, b.x > a.x);
}

@fragment fn fs_main(@location(0) world: vec3f, @location(1) rest: vec2f) -> @location(0) vec4f {
  let uv = rest / u.patchSize;
  let e = 1.0 / f32(NU);
  let dwx = u.patchSize / f32(NU);
  let bed = groundAt(world.xz).x;
  let depth = max(world.y - bed, 0.0);
  let amp = shelter(rest);
  let dist = length(u.camPos - world);
  let night = nightAmount(u.sunDir);
  let day = dayAmount(u.sunDir);

  let dC = sampleDisp(uv);
  let dX = sampleDisp(uv + vec2f(e, 0.0));
  let dZ = sampleDisp(uv + vec2f(0.0, e));
  let ch = u.choppyScale * amp;
  let hs = u.heightScale * amp;
  let tX = vec3f(dwx + (dX.x - dC.x) * ch, (dX.y - dC.y) * hs, (dX.z - dC.z) * ch);
  let tZ = vec3f((dZ.x - dC.x) * ch, (dZ.y - dC.y) * hs, dwx + (dZ.z - dC.z) * ch);
  var n = normalize(cross(tZ, tX));
  if (n.y < 0.0) { n = -n; }

  // Wind ripples, finest near the viewer
  let grazing = mix(0.45, 1.0, smoothstep(0.02, 0.25, normalize(u.camPos - world).y));
  let keep = vec3f(1.0) - smoothstep(vec3f(70.0, 32.0, 12.0) * grazing, vec3f(190.0, 85.0, 38.0) * grazing, vec3f(dist));
  if (keep.x > 0.0) {
    let slope = rippleSlope(world.xz, u.time, keep);
    let gust = 0.45 + 0.9 * smoothstep(0.35, 0.7, vnoise(vec3f(world.xz * 0.035 + u.time * 0.05, 3.0)));
    n = normalize(n - vec3f(slope.x, 0.0, slope.y) * 0.24 * gust);
  }

  // Far away the swell is smaller than a pixel: settle the normal instead of letting it sparkle
  n = normalize(mix(n, vec3f(0.0, 1.0, 0.0), smoothstep(90.0, 420.0, dist) * 0.72));
  let v = normalize(u.camPos - world);
  let sun = normalize(u.sunDir);
  let shade = sunShadow(world + vec3f(0.0, 0.3, 0.0), sun);
  let refl = skyColor(reflect(-v, n), u.sunDir);
  let facing = max(dot(n, v), 0.0);
  let fres = 0.02 + 0.98 * pow(1.0 - facing, 5.0);

  let glow = mix(mix(0.75, 1.55, day), 0.10, night);
  let deep = vec3f(0.006, 0.036, 0.062) * mix(1.0, 1.6, day);
  let body = vec3f(0.026, 0.150, 0.165) * glow;
  var water = mix(deep, body, pow(facing, 0.6) * 0.85);
  // Clear shallows: the rock shows through and turns green with depth
  if (bed > -8.9) {
    let stone = mix(vec3f(0.20, 0.17, 0.12), vec3f(0.34, 0.29, 0.21), fbm(vec3f(world.xz * 0.9, 1.0), 2)) * glow * mix(0.55, 1.0, shade);
    water = mix(water, stone, exp(-depth * vec3f(0.95, 0.36, 0.42) * 1.15));
  }

  let crest = clamp(world.y * 0.10 + 0.32, 0.0, 1.0);
  let sss = pow(max(dot(v, -sun), 0.0), 3.0) * crest;
  water += mix(vec3f(0.95, 0.34, 0.14), vec3f(0.10, 0.55, 0.48), day) * sss * 0.8 * (1.0 - night) * shade;
  water *= mix(0.90, 1.0, shade);

  var col = mix(water, refl, mix(0.03, 0.93, fres));
  let h = normalize(sun + v);
  let spec = pow(max(dot(n, h), 0.0), 900.0) * 5.5 + pow(max(dot(n, h), 0.0), 140.0) * 0.35;
  col += mix(vec3f(1.8, 1.1, 0.62), vec3f(1.6, 1.5, 1.3), day) * spec * shade * (1.0 - night);

  // --- foam
  let jx = 1.0 + (dX.x - dC.x) * ch / dwx;
  let jz = 1.0 + (dZ.z - dC.z) * ch / dwx;
  let jac = jx * jz - (dZ.x - dC.x) * (dX.z - dC.z) * ch * ch / (dwx * dwx);
  var foam = vec2f(smoothstep(u.foamScale, u.foamScale * 0.35, jac), 0.35);

  // Swash: bands that run in to the rock and thin out
  if (depth < 5.0) {
    let wander = vnoise(vec3f(world.xz * 0.28, u.time * 0.12)) * 2.4;
    let run = sin(depth * 3.6 + u.time * 1.15 + wander * 2.6) * 0.5 + 0.5;
    foam = stronger(foam, vec2f(clamp(exp(-depth * 1.25) * (0.42 + run * 1.05) - 0.16, 0.0, 1.0), 0.18));
  }

  for (var i = 0; i < 8; i++) {
    let w = u.wakes[i];
    if (w.w <= 0.0) { continue; }
    let rel = world.xz - w.xy;
    if (dot(rel, rel) > 3600.0) { continue; }
    let fwd = vec2f(cos(w.z), -sin(w.z));
    let behind = -dot(rel, fwd) + w.w;
    let side = abs(dot(rel, vec2f(-fwd.y, fwd.x)));
    if (behind < -0.6) { continue; }
    let arm = exp(-pow((side - 0.5 - max(behind, 0.0) * 0.30) / (0.35 + behind * 0.035), 2.0)) * exp(-behind / 17.0);
    let hull = smoothstep(w.w * 1.7, w.w * 2.1, behind);
    let trail = exp(-pow(side / (0.9 + behind * 0.05), 2.0)) * hull * exp(-(behind - w.w * 2.0) / 20.0);
    foam = stronger(foam, vec2f(arm * 0.85 + trail * 0.75, 0.15));
  }

  if (u.splash.z >= 0.0 && u.splash.w > 0.0) {
    let ring = length(world.xz - u.splash.xy);
    let front = u.splash.z * 7.5;
    let wash = exp(-pow((ring - front) / 2.2, 2.0)) + 0.8 * (1.0 - smoothstep(front * 0.75, front, ring));
    foam = stronger(foam, vec2f(clamp(wash * u.splash.w * exp(-u.splash.z * 0.42), 0.0, 1.0), 0.3));
  }

  var white = 0.0;
  if (foam.x > 0.012) {
    let lace = fbm(vec3f(world.xz * 1.15 + u.time * 0.06, u.time * 0.10), 4);
    let bubbles = mix(0.44, fbm(vec3f(world.xz * 4.6, u.time * 0.25 + 5.0), 3), keep.y);
    white = foam.x * mix(foam.y, 1.0, smoothstep(0.36, 0.60, lace * 0.72 + bubbles * 0.42));
  }
  let foamLight = mix(vec3f(0.98, 0.80, 0.66), vec3f(0.95, 0.98, 1.0), day) * mix(0.52, 0.95, shade);
  col = mix(col, foamLight * mix(1.0, 0.13, night), clamp(white, 0.0, 1.0) * 0.92);

  // --- winter: plates of ice, thickest in the shelter of the rocks
  if (u.season.y > 0.0 && dist < 260.0 && bed > -8.9) {
    let q = world.xz * 0.21;
    let ci = floor(q);
    var d1 = 9.0;
    var d2 = 9.0;
    var id = 0.0;
    for (var y = -1; y <= 1; y++) {
      for (var x = -1; x <= 1; x++) {
        let c = ci + vec2f(f32(x), f32(y));
        let r = vec2f(hash31(vec3f(c, 1.0)), hash31(vec3f(c, 2.0)));
        let d = length(c + r - q);
        if (d < d1) { d2 = d1; d1 = d; id = hash31(vec3f(c, 3.0)); } else if (d < d2) { d2 = d; }
      }
    }
    let reach = u.season.y * (1.30 - smoothstep(0.5, 8.0, depth) * 1.22);
    let plate = smoothstep(0.03, 0.09, d2 - d1 + (vnoise(vec3f(world.xz * 1.6, 8.0)) - 0.5) * 0.05) * step(id, reach);
    let frost = fbm(vec3f(world.xz * 0.8, 2.0), 4);
    let iceCol = mix(vec3f(0.50, 0.60, 0.65), vec3f(0.88, 0.91, 0.94), smoothstep(0.30, 0.52, frost));
    let up = max(sun.y, 0.0);
    let above = skyColor(normalize(vec3f(0.2, 0.55, 0.3)), u.sunDir);
    let light = mix(above, vec3f(dot(above, vec3f(0.30, 0.55, 0.15))), 0.4) * 0.75 + mix(vec3f(1.6, 0.98, 0.58), vec3f(1.6, 1.5, 1.35), day) * (up + 0.12) * shade * (1.0 - night) + vec3f(0.06, 0.08, 0.12) * night;
    col = mix(col, iceCol * light, plate * 0.95);
  }

  let dir = normalize(world - u.camPos);
  let horizonCol = skyColor(normalize(vec3f(dir.x, 0.04, dir.z)), u.sunDir);
  let haze = max(0.55 * (1.0 - exp(-max(dist - 120.0, 0.0) * 0.0022)), smoothstep(u.worldSize * 0.42, u.worldSize * 0.72, dist));
  return vec4f(mix(col, horizonCol, haze), 1.0);
}
