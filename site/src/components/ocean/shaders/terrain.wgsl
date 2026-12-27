// Archipelago bedrock: banded gneiss, cracks, the black lichen belt above the waterline, heath in the hollows, snow.

import { dayAmount, nightAmount, skyColor } from "./sky.wgsl";
import { detail, fbm, tilt, vnoise } from "./noise.wgsl";

struct Terrain {
  viewProj: mat4x4f,
  camPos: vec3f,
  time: f32,
  sunDir: vec3f,
  worldSize: f32,
  // x: snow, y: ice, z: summer green, w: autumn
  season: vec4f,
}

const RES: i32 = 512;
const ORIGIN = vec2f(-150.0, -170.0);
const EXTENT: f32 = 300.0;

@group(0) @binding(0) var<uniform> u: Terrain;
@group(0) @binding(1) var<storage, read> ground: array<vec2f>;

fn shadeTop(p: vec2f) -> f32 {
  let g = (p - ORIGIN) / EXTENT * f32(RES) - 0.5;
  let i = vec2i(floor(g));
  if (i.x < 0 || i.y < 0 || i.x >= RES - 1 || i.y >= RES - 1) { return -99.0; }
  let f = fract(g);
  let o = i.y * RES + i.x;
  return mix(mix(ground[o].y, ground[o + 1].y, f.x), mix(ground[o + RES].y, ground[o + RES + 1].y, f.x), f.y);
}

fn sunShadow(p: vec3f, sun: vec3f) -> f32 {
  return smoothstep(-0.55, 0.55, p.y - shadeTop(p.xz));
}

struct VOut {
  @builtin(position) clip: vec4f,
  @location(0) world: vec3f,
  @location(1) normal: vec3f,
}

@vertex fn vs_main(@location(0) position: vec3f, @location(1) normal: vec3f) -> VOut {
  var o: VOut;
  o.clip = u.viewProj * vec4f(position, 1.0);
  o.world = position;
  o.normal = normal;
  return o;
}

@fragment fn fs_main(@location(0) world: vec3f, @location(1) normal: vec3f) -> @location(0) vec4f {
  let dist = length(u.camPos - world);
  let v = normalize(u.camPos - world);
  let sun = normalize(u.sunDir);
  let night = nightAmount(u.sunDir);
  let day = dayAmount(u.sunDir);
  let base = normalize(normal);
  let near = 1.0 - smoothstep(60.0, 170.0, dist);

  let broad = fbm(world * 0.11, 3);
  let pixel = dist * 0.0009;
  let midD = detail(world, 0.75, 4, pixel);
  let fineD = detail(world + 31.0, 4.2, 4, pixel);
  let mid = midD.w;
  let fine = fineD.w;

  // Bedrock layers, tilted and folded
  let fold = dot(world, vec3f(0.36, 1.25, -0.52)) + broad * 7.0;
  let layer = vnoise(vec3f(fold * 1.7, broad * 3.0, 0.5));
  let vein = smoothstep(0.80, 0.90, vnoise(vec3f(fold * 3.1 + mid * 2.0, mid * 2.0, 7.0)));
  // Frost cracks: long, few, and never thinner than a pixel
  let warp = vec3f(broad, mid * 0.35, broad * 0.6) * 1.8;
  let gap = abs(vnoise(world * vec3f(0.17, 0.40, 0.33) + warp) - 0.5);
  let wide = 0.010 + pixel * 0.35;
  let crack = (1.0 - smoothstep(wide * 0.4, wide * 1.8, gap)) * mix(0.25, 0.75, near) * smoothstep(0.30, 0.55, broad + mid * 0.2);

  var n = tilt(base, midD.xyz * mix(0.35, 0.80, near) + fineD.xyz * 0.17);

  var rock = mix(vec3f(0.335, 0.300, 0.285), vec3f(0.515, 0.425, 0.375), smoothstep(0.25, 0.75, layer));
  rock = mix(rock, vec3f(0.40, 0.405, 0.42), smoothstep(0.40, 0.68, broad) * 0.7);
  rock = mix(rock, vec3f(0.72, 0.67, 0.61), vein * 0.55);
  rock *= 0.74 + fine * 0.62;
  rock *= 1.0 - crack * 0.62;

  // Zones above the sea: weed, black lichen belt, orange lichen, then pale lichen
  let edge = world.y + (mid - 0.5) * 1.3;
  let weed = 1.0 - smoothstep(-0.35, 0.18, edge);
  let blackBelt = smoothstep(0.0, 0.3, edge) * (1.0 - smoothstep(0.85, 1.55, edge));
  rock = mix(rock, vec3f(0.062, 0.060, 0.058), blackBelt * 0.80);
  rock = mix(rock, vec3f(0.095, 0.105, 0.045), weed * 0.88);
  if (edge > 1.2) {
    let orange = smoothstep(0.56, 0.68, vnoise(world * 2.3 + 31.0)) * smoothstep(1.2, 1.8, edge) * (1.0 - smoothstep(2.8, 4.6, edge));
    rock = mix(rock, vec3f(0.62, 0.36, 0.07), orange * 0.62);
    let pale = smoothstep(0.52, 0.64, fbm(world * 1.9 + 57.0, 3)) * smoothstep(1.8, 3.2, edge);
    rock = mix(rock, vec3f(0.50, 0.53, 0.45), pale * 0.42);
  }

  // Heath and grass where soil collects
  let flatness = smoothstep(0.80, 0.955, base.y);
  let soil = smoothstep(0.45, 0.60, broad * 0.62 + mid * 0.42) * flatness * smoothstep(1.9, 3.3, world.y);
  if (soil > 0.0) {
    let tuftD = detail(world * vec3f(1.0, 0.4, 1.0) + 7.0, 5.5, 3, pixel);
    let tuft = tuftD.w;
    var heath = mix(vec3f(0.145, 0.130, 0.070), vec3f(0.115, 0.200, 0.050), u.season.z);
    heath = mix(heath, vec3f(0.36, 0.165, 0.055), u.season.w * smoothstep(0.35, 0.6, mid));
    heath = mix(heath, vec3f(0.33, 0.13, 0.24), u.season.z * smoothstep(0.62, 0.70, vnoise(world * 1.4 + 9.0)) * 0.6);
    let cover = soil * smoothstep(0.20, 0.42, tuft + soil * 0.3);
    rock = mix(rock, heath * (0.55 + tuft * 1.1), cover);
    n = normalize(mix(n, tilt(base, tuftD.xyz * 0.30), cover * near));
  }

  // Snow settles on ledges and lies thinner by the sea
  let snowLine = u.season.x * smoothstep(0.7, 2.0, world.y + mid);
  let snow = smoothstep(0.50, 0.72, base.y + (mid - 0.5) * 0.55 + (snowLine - 1.0) * 0.6) * smoothstep(0.02, 0.4, snowLine) * (1.0 - crack * 0.5);
  rock = mix(rock, vec3f(0.86, 0.90, 0.96), snow);
  n = normalize(mix(n, base, snow * 0.65));

  let ndotl = max(dot(n, sun), 0.0);
  let shade = sunShadow(world + base * 0.45, sun);
  let skyRaw = skyColor(normalize(vec3f(n.x, max(n.y, 0.15), n.z)), u.sunDir);
  let sky = mix(skyRaw, vec3f(dot(skyRaw, vec3f(0.30, 0.55, 0.15))), 0.45) * mix(1.25, 0.95, day);
  let occlusion = (1.0 - crack * 0.45) * (0.72 + 0.28 * base.y);
  let moon = max(dot(n, normalize(vec3f(0.24, 0.48, 0.55))), 0.0);
  var light = sky * 0.66 * occlusion;
  light += mix(vec3f(1.75, 1.06, 0.62), vec3f(1.72, 1.62, 1.44), day) * ndotl * shade * (1.0 - night);
  light += vec3f(0.13, 0.17, 0.24) * (moon + 0.25) * night;
  var lit = rock * light;

  // Wet shine below the splash line
  let wet = (1.0 - smoothstep(0.1, 0.95, edge)) * (1.0 - snow);
  lit *= 1.0 - wet * 0.32;
  let h = normalize(sun + v);
  let spec = pow(max(dot(n, h), 0.0), mix(14.0, 90.0, wet)) * mix(0.05, 0.85, wet) * shade * (1.0 - night);
  lit += vec3f(1.45, 1.0, 0.65) * spec;
  lit += skyColor(reflect(-v, n), u.sunDir) * wet * 0.22 * pow(1.0 - max(dot(n, v), 0.0), 3.0);
  // Snow sparkle
  if (snow * near * ndotl > 0.05) {
    lit += vec3f(1.0, 0.98, 0.94) * snow * near * step(0.985, vnoise(world * 26.0)) * ndotl * shade * 0.8;
  }

  let dir = normalize(world - u.camPos);
  let horizonCol = skyColor(normalize(vec3f(dir.x, 0.04, dir.z)), u.sunDir);
  let haze = max(1.0 - exp(-max(dist - 70.0, 0.0) * 0.0014), smoothstep(u.worldSize * 0.42, u.worldSize * 0.62, dist));
  return vec4f(mix(lit, horizonCol, haze), 1.0);
}
