// Launch spray: droplets thrown up where the hull meets the water. No simulation, each one is a function of time.

import { dayAmount, nightAmount } from "./sky.wgsl";
import { hash31 } from "./noise.wgsl";

struct Spray {
  viewProj: mat4x4f,
  camPos: vec3f,
  age: f32,
  sunDir: vec3f,
  strength: f32,
  origin: vec3f,
  heading: f32,
}

@group(0) @binding(0) var<uniform> u: Spray;

struct VOut {
  @builtin(position) clip: vec4f,
  @location(0) uv: vec2f,
  @location(1) alpha: f32,
}

@vertex fn vs_main(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VOut {
  var quad = array<vec2f, 6>(
    vec2f(-1.0, -1.0), vec2f(1.0, -1.0), vec2f(-1.0, 1.0),
    vec2f(-1.0, 1.0), vec2f(1.0, -1.0), vec2f(1.0, 1.0),
  );
  let q = quad[vi];
  let id = f32(ii);
  let r = vec4f(hash31(vec3f(id, 1.0, 3.0)), hash31(vec3f(id, 2.0, 5.0)), hash31(vec3f(id, 3.0, 7.0)), hash31(vec3f(id, 4.0, 11.0)));

  let t = u.age - r.w * 0.85;
  let fwd = vec2f(cos(u.heading), -sin(u.heading));
  let right = vec2f(-fwd.y, fwd.x);
  let side = select(-1.0, 1.0, r.x > 0.5);
  let start = vec3f(u.origin.x, u.origin.y, u.origin.z)
    + vec3f(fwd.x, 0.0, fwd.y) * (r.y * 9.0 - 2.0)
    + vec3f(right.x, 0.0, right.y) * side * 1.6;
  let out2 = right * side * (2.2 + r.z * 6.5) + fwd * (1.5 + r.y * 4.5);
  let up = (5.0 + fract(r.x * 7.0) * 10.0) * u.strength;
  let pos = start + vec3f(out2.x * t, up * t - 4.9 * t * t, out2.y * t);

  let life = clamp(1.0 - t / 2.1, 0.0, 1.0) * step(0.0, t) * step(-0.6, pos.y);
  let mist = step(0.82, r.z);
  let size = mix(0.05 + r.x * 0.09, 0.6 + t * 1.1, mist) * step(0.001, life);

  let toCam = normalize(u.camPos - pos);
  let across = normalize(cross(vec3f(0.0, 1.0, 0.0), toCam));
  let above = cross(toCam, across);
  let world = pos + (across * q.x + above * q.y * (1.0 + 0.7 * (1.0 - mist))) * size;

  var o: VOut;
  o.clip = u.viewProj * vec4f(world, 1.0);
  o.uv = q;
  o.alpha = life * mix(0.90, 0.13, mist);
  return o;
}

@fragment fn fs_main(@location(0) uv: vec2f, @location(1) alpha: f32) -> @location(0) vec4f {
  let soft = 1.0 - smoothstep(0.15, 1.0, length(uv));
  let light = mix(vec3f(1.15, 0.90, 0.72), vec3f(1.1, 1.15, 1.2), dayAmount(u.sunDir)) * mix(1.0, 0.16, nightAmount(u.sunDir));
  return vec4f(light, soft * alpha);
}
