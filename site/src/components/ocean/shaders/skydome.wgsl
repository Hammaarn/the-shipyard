// An inside-out sphere centered on the camera.

import { dayAmount, nightAmount, skyColor } from "./sky.wgsl";
import { fbm } from "./noise.wgsl";

struct Sky {
  viewProj: mat4x4f,
  camPos: vec3f,
  radius: f32,
  sunDir: vec3f,
  time: f32,
}

@group(0) @binding(0) var<uniform> u: Sky;

struct VOut {
  @builtin(position) clip: vec4f,
  @location(0) dir: vec3f,
}

@vertex fn vs_main(@location(0) position: vec3f) -> VOut {
  var o: VOut;
  let world = position * u.radius + u.camPos;
  o.clip = u.viewProj * vec4f(world, 1.0);
  o.dir = normalize(position);
  return o;
}

fn starField(d: vec3f) -> f32 {
  let p = d * 190.0;
  let c = floor(p);
  let h = fract(sin(dot(c, vec3f(127.1, 311.7, 74.7))) * 43758.5453);
  let s = 1.0 - smoothstep(0.05, 0.34, length(fract(p) - 0.5));
  return s * step(0.988, h) * (0.35 + 0.65 * fract(h * 917.0));
}

@fragment fn fs_main(@location(0) dir: vec3f) -> @location(0) vec4f {
  let d = normalize(dir);
  let stars = starField(d) * nightAmount(u.sunDir) * smoothstep(0.04, 0.22, d.y);
  let night = nightAmount(u.sunDir);
  let day = dayAmount(u.sunDir);
  let sun = normalize(u.sunDir);
  var col = skyColor(d, u.sunDir);

  // High, thin cloud drifting with the wind, lit from the sun side
  let plane = d.xz / (max(d.y, 0.0) + 0.16);
  let drift = vec3f(plane * vec2f(0.9, 1.5) + vec2f(u.time * 0.006, u.time * 0.002), 4.0);
  let warped = drift + fbm(drift * 1.7, 2) * 0.95;
  let shape = fbm(warped, 5);
  let lean = fbm(warped + vec3f(sun.x, sun.z, 0.0) * 0.16, 3) + 0.03;
  let cover = smoothstep(0.47, 0.76, shape) * smoothstep(0.015, 0.16, d.y);
  let toSun = pow(max(dot(d, sun), 0.0), 5.0);
  var cloud = mix(vec3f(1.05, 0.56, 0.40), vec3f(1.05, 1.08, 1.12), day);
  cloud = cloud * (0.72 + clamp((shape - lean) * 3.2, -0.3, 0.5)) + vec3f(1.2, 0.62, 0.30) * toSun * 0.6 * (1.0 - day);
  cloud = mix(cloud, vec3f(0.060, 0.085, 0.135), night);
  col = mix(col, cloud, cover * mix(0.66, 0.50, night));

  return vec4f(col + vec3f(0.85, 0.92, 1.0) * stars * (1.0 - cover), 1.0);
}
