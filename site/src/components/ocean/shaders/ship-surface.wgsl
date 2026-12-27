// Ships and shore buildings: planked hulls, seamed sailcloth, boarded red walls, tiled roofs, pine.

import { dayAmount, nightAmount, skyColor } from "./sky.wgsl";
import { detail, fbm, seam, tilt, vnoise } from "./noise.wgsl";

struct ShipUniform {
  viewProj: mat4x4f,
  camPos: vec3f,
  shipScale: f32,
  sunDir: vec3f,
  heading: f32,
  hullAccent: vec3f,
  time: f32,
  shipXZ: vec2f,
  worldSize: f32,
  patchSize: f32,
  heightScale: f32,
  choppyScale: f32,
  draftOffset: f32,
  isStaticIsland: f32,
  // x: 0 off, 1 hide above y, 2 hide below y (sails drop from the masthead); y: height in hull units; z: 1 = paint in progress; w: painted up to
  reveal: vec4f,
  // x: lift in metres, y: 1 = ashore (no wave motion), z: pitch on the slipway
  pose: vec4f,
  // x: snow, y: ice, z: summer green, w: autumn
  season: vec4f,
}

const RES: i32 = 512;
const ORIGIN = vec2f(-150.0, -170.0);
const EXTENT: f32 = 300.0;

@group(0) @binding(0) var<uniform> u: ShipUniform;
@group(0) @binding(1) var disp: texture_2d<f32>;
@group(0) @binding(2) var dispSamp: sampler;
@group(0) @binding(3) var<storage, read> ground: array<vec2f>;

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

fn sampleOceanDisp(worldXZ: vec2f) -> vec3f {
  let d = textureSampleLevel(disp, dispSamp, worldXZ / u.patchSize, 0.0).xyz;
  return vec3f(d.x * u.choppyScale, d.y * u.heightScale, d.z * u.choppyScale);
}

struct VIn {
  @location(0) position: vec3f,
  @location(1) normal: vec3f,
  @location(2) color: vec3f,
  @location(3) matInfo: vec2f,
}

struct VOut {
  @builtin(position) clip: vec4f,
  @location(0) world: vec3f,
  @location(1) normal: vec3f,
  @location(2) color: vec3f,
  @location(3) matInfo: vec2f,
  @location(4) waterY: f32,
  @location(5) local: vec3f,
  @location(6) localN: vec3f,
}

fn rotateY(v: vec3f, angle: f32) -> vec3f {
  let c = cos(angle);
  let s = sin(angle);
  return vec3f(v.x * c + v.z * s, v.y, -v.x * s + v.z * c);
}

fn rotatePitchRoll(v: vec3f, pitch: f32, roll: f32) -> vec3f {
  let cr = cos(roll);
  let sr = sin(roll);
  let p1 = vec3f(v.x, v.y * cr - v.z * sr, v.y * sr + v.z * cr);
  let cp = cos(pitch);
  let sp = sin(pitch);
  return vec3f(p1.x * cp - p1.y * sp, p1.x * sp + p1.y * cp, p1.z);
}

@vertex fn vs_main(input: VIn) -> VOut {
  let fwdXZ = vec2f(cos(u.heading), -sin(u.heading));
  let rightXZ = vec2f(sin(u.heading), cos(u.heading));
  var localPos = input.position;
  let localNorm = input.normal;
  let afloat = 1.0 - u.pose.y;
  let dispCenter = sampleOceanDisp(u.shipXZ) * afloat;
  let spanBow = 0.85 * u.shipScale;
  let spanBeam = 0.34 * u.shipScale;

  var worldPos: vec3f;
  var worldNorm: vec3f;
  var waterY: f32 = 0.0;

  if (u.isStaticIsland > 0.5) {
    // Pines give a little in the wind
    if (input.matInfo.x > 5.5 && input.matInfo.x < 6.5) {
      localPos.x += sin(u.time * 1.3 + input.position.x * 3.0 + input.position.z * 2.0) * 0.006 * input.matInfo.y;
    }
    worldNorm = normalize(rotateY(localNorm, u.heading));
    worldPos = vec3f(u.shipXZ.x, u.draftOffset, u.shipXZ.y) + rotateY(localPos * u.shipScale, u.heading);
    waterY = 0.0;
  } else {
    let hBow = sampleOceanDisp(u.shipXZ + fwdXZ * spanBow).y;
    let hStern = sampleOceanDisp(u.shipXZ - fwdXZ * spanBow).y;
    let hStar = sampleOceanDisp(u.shipXZ + rightXZ * spanBeam).y;
    let hPort = sampleOceanDisp(u.shipXZ - rightXZ * spanBeam).y;
    let pitchAngle = clamp(atan2(hBow - hStern, spanBow * 2.0) * 0.65, -0.22, 0.22) * afloat + u.pose.z;
    let rollAngle = clamp(atan2(hStar - hPort, spanBeam * 2.0) * 0.55 + 0.055, -0.24, 0.24) * afloat;

    if (input.matInfo.y >= 1.9) {
      let tDist = input.matInfo.y - 2.0;
      localPos.z += sin(u.time * 7.2 - tDist * 5.0 + u.shipXZ.x * 0.2) * 0.05 * tDist;
      localPos.y += cos(u.time * 5.4 - tDist * 4.0) * 0.015 * tDist;
    } else if (input.matInfo.y > 0.02) {
      let breath = sin(u.time * 1.45 + u.shipXZ.x * 0.1 + localPos.y * 1.8) * 0.028 * input.matInfo.y;
      localPos += normalize(localNorm + vec3f(0.0001)) * breath;
    }

    worldNorm = normalize(rotateY(rotatePitchRoll(localNorm, pitchAngle, rollAngle), u.heading));
    let offset = rotateY(rotatePitchRoll(localPos * u.shipScale, pitchAngle, rollAngle), u.heading);
    worldPos = vec3f(
      u.shipXZ.x + dispCenter.x,
      dispCenter.y + u.draftOffset * u.shipScale + u.pose.x,
      u.shipXZ.y + dispCenter.z
    ) + offset;
    waterY = dispCenter.y - u.pose.y * 40.0;
  }

  var out: VOut;
  out.clip = u.viewProj * vec4f(worldPos, 1.0);
  out.world = worldPos;
  out.normal = worldNorm;
  out.color = input.color;
  out.matInfo = input.matInfo;
  out.waterY = waterY;
  out.local = input.position;
  out.localN = localNorm;
  return out;
}

@fragment fn fs_main(
  @location(0) world: vec3f,
  @location(1) normal: vec3f,
  @location(2) color: vec3f,
  @location(3) matInfo: vec2f,
  @location(4) waterY: f32,
  @location(5) local: vec3f,
  @location(6) localN: vec3f,
) -> @location(0) vec4f {
  let isLand = u.isStaticIsland > 0.5;
  let night = nightAmount(u.sunDir);
  let day = dayAmount(u.sunDir);
  let v = normalize(u.camPos - world);
  let sun = normalize(u.sunDir);
  let dist = length(u.camPos - world);
  let mat = i32(floor(matInfo.x + 0.5));
  // Coordinates in metres, so grain has the same size on a boathouse and a hull
  let m = local * u.shipScale;
  let ln = normalize(localN + vec3f(0.00001));
  var geo = normalize(normal);
  if (dot(geo, v) < 0.0) { geo = -geo; }

  // --- patterns. Seams need screen-space derivatives, so they stay outside branches. Noise does not.
  let along = normalize(cross(vec3f(0.0, 1.0, 0.0), ln) + vec3f(0.00001, 0.0, 0.0));
  let wallU = dot(m, along);
  let batten = seam(wallU / 0.62, 0.10);
  var grainWall = 0.47;
  var grainLong = 0.47;
  var grainFine = 0.44;
  if (isLand && (mat == 5 || mat == 2 || mat == 1)) { grainWall = fbm(vec3f(wallU * 5.0, m.y * 0.55, 3.0), 3) + 0.03; }
  if (!isLand && (mat == 0 || mat == 5)) { grainLong = fbm(vec3f(m.x * 0.8, m.y * 7.0, m.z * 7.0), 3) + 0.03; }
  if (mat == 1) { grainFine = fbm(m * vec3f(3.0, 9.0, 9.0) + 13.0, 3); }
  let onHull = select(1.0 - smoothstep(0.44, 0.50, local.y), 0.0, isLand);
  let strake = seam(m.y / 0.215 + 0.22 * sin(m.x * 0.22), 0.030) * onHull;
  let deckSeam = seam(m.z / 0.30, 0.045);
  let butt = seam(m.x / 2.7 + floor(m.y / 0.215) * 0.37, 0.004) * onHull;
  let slope = m.y / 0.36;
  let tileRow = fract(slope);
  let tileCol = abs(fract(wallU / 0.44 + 0.5 * floor(slope)) - 0.5) * 2.0;
  let cloth = seam(m.x / 0.92 + m.y * 0.03, 0.022);
  let reef = seam(m.y / 2.6 + 0.1, 0.010);
  let pixel = dist * 0.0009;
  // One detail layer per pixel, tuned to the material: needles, wood fibre, slack cloth or tool marks
  var layer = vec2f(2.2, 0.030);
  if (mat == 6) { layer = vec2f(3.2, 0.55); }
  if (mat == 1) { layer = vec2f(5.0, 0.060); }
  if (mat == 2 && !isLand) { layer = vec2f(0.34, 0.62); }
  if (mat == 7) { layer = vec2f(4.5, 0.050); }
  var surface = vec4f(0.0, 0.0, 0.0, 0.47);
  if (mat == 6 || mat == 1 || mat == 7 || (mat == 2 && !isLand)) { surface = detail(m, layer.x, 3, pixel); }
  let sag = surface.w;
  let needles = surface.w;
  var tips = 0.5;
  if (mat == 6 && pixel < 0.08) { tips = mix(0.5, vnoise(m * 9.0), 1.0 - smoothstep(0.02, 0.08, pixel)); }
  var grit = 0.47;
  if (mat != 6) { grit = fbm(m * 1.6 + 40.0, 3) + 0.03; }
  let close = 1.0 - smoothstep(55.0, 190.0, dist);

  // Battens and tile edges catch the light on their own side
  var slopeM = surface.xyz * layer.y;
  if (mat == 5 && isLand) { slopeM += along * sin(wallU / 0.62 * 6.2832) * batten * 0.55; }
  if (mat == 7) { slopeM += along * (fract(wallU / 0.44 + 0.5 * floor(slope)) - 0.5) * 0.9 * close; }
  let n = tilt(geo, rotateY(slopeM, u.heading));

  if (u.reveal.x > 0.5 && u.reveal.x < 1.5 && local.y > u.reveal.y) { discard; }
  if (u.reveal.x > 1.5 && local.y < u.reveal.y) { discard; }

  let dir = normalize(world - u.camPos);
  let horizonCol = skyColor(normalize(vec3f(dir.x, 0.04, dir.z)), u.sunDir);
  let haze = max(1.0 - exp(-max(dist - 70.0, 0.0) * 0.0014), smoothstep(u.worldSize * 0.42, u.worldSize * 0.62, dist));

  // --- lamps and window panes: brighter as the light goes
  if (mat == 4) {
    var glow = color * mix(mix(0.72, 0.30, day), 1.25, night);
    if (isLand && matInfo.y > 0.5) { glow *= 0.38 + 0.85 * pow(max(sin(u.time * 1.6), 0.0), 3.0); }
    return vec4f(mix(glow, horizonCol, haze * 0.7), 1.0);
  }

  // --- base colour per material
  var albedo = color;
  if (mat == 0) {
    albedo *= 0.62 + grainLong * 0.78;
    albedo *= 1.0 - strake * 0.30 * close;
    if (!isLand) { albedo = mix(albedo, albedo * u.hullAccent * 1.4, 0.15); }
  }
  if (mat == 1) {
    albedo *= 0.58 + grainFine * 0.85;
    let top = smoothstep(0.55, 0.85, abs(ln.y)) * select(1.0, 0.0, isLand);
    albedo *= 1.0 - deckSeam * 0.62 * top * close;
    if (isLand && abs(ln.y) < 0.3) { albedo *= (0.70 + grainWall * 0.55) * (1.0 - batten * 0.35 * close); }
    // Timber left outdoors goes silver
    if (isLand) { albedo = mix(albedo, vec3f(0.36, 0.34, 0.31) * (0.6 + grainFine * 0.8), 0.42 * smoothstep(0.35, 0.65, grit)); }
  }
  if (mat == 2) {
    if (isLand) {
      albedo *= 0.86 + grainWall * 0.25;
    } else {
      albedo *= 0.88 + sag * 0.22;
      albedo *= 1.0 - cloth * 0.24 - reef * 0.22;
      albedo = mix(albedo, vec3f(0.55, 0.44, 0.30), smoothstep(0.55, 0.8, grit) * 0.16);
    }
  }
  if (mat == 3) { albedo *= 0.75 + grit * 0.45; }
  if (mat == 5) {
    if (isLand) {
      // Falu red: matt pigment, paler where the sun has worked on it
      albedo *= 0.70 + grainWall * 0.62;
      albedo = mix(albedo, albedo * 1.35 + vec3f(0.05, 0.02, 0.015), smoothstep(0.45, 0.72, grit) * 0.35);
      albedo *= 1.0 - smoothstep(0.25, 0.75, batten) * 0.10;
    } else {
      let painted = mix(1.0, 1.0 - smoothstep(u.reveal.w - 0.02, u.reveal.w + 0.02, local.y), u.reveal.z);
      let coat = mix(albedo, u.hullAccent, 0.88) * (0.88 + grainLong * 0.22);
      let oak = vec3f(0.60, 0.41, 0.23) * (0.60 + grainLong * 0.80);
      albedo = mix(oak, coat, painted);
      albedo *= 1.0 - max(strake * 0.26, butt * 0.22) * close;
      albedo = mix(albedo, albedo * 0.55, smoothstep(0.60, 0.78, grit) * 0.18);
    }
  }
  if (mat == 6) {
    albedo *= 0.42 + needles * 1.15 + tips * 0.20;
    albedo = mix(albedo, albedo * vec3f(1.45, 1.10, 0.62), u.season.w * 0.35);
  }
  if (mat == 7) {
    albedo *= (0.55 + tileRow * 0.55) * (0.72 + (1.0 - tileCol * tileCol) * 0.40) * (0.80 + grit * 0.45);
    albedo = mix(albedo, vec3f(0.17, 0.19, 0.09), smoothstep(0.58, 0.72, grit) * 0.45 * u.season.z);
  }

  // Salt line and wet planks
  if (!isLand && (mat == 0 || mat == 5)) {
    let above = world.y - waterY + (grit - 0.5) * 0.5;
    albedo *= mix(0.42, 1.0, smoothstep(-0.2, 0.75, above));
    albedo = mix(albedo, vec3f(0.62, 0.60, 0.55), smoothstep(0.55, 0.8, above) * (1.0 - smoothstep(0.9, 1.35, above)) * 0.14);
  }

  // Snow on every ledge, roof and branch ashore
  var snow = 0.0;
  if (isLand && u.season.x > 0.0) {
    let hold = select(smoothstep(0.35, 0.65, geo.y + (grit - 0.5) * 0.35), smoothstep(0.10, 0.62, geo.y * 0.7 + needles * 0.75 - 0.18), mat == 6);
    snow = hold * u.season.x * select(1.0, 0.72, mat == 6);
    albedo = mix(albedo, vec3f(0.86, 0.90, 0.96), snow);
  }

  // --- light
  let shade = sunShadow(world + geo * 0.6, sun);
  let ndotl = max(dot(n, sun), 0.0);
  let skyRaw = skyColor(normalize(vec3f(n.x, max(n.y, 0.12), n.z)), u.sunDir);
  let ambient = mix(skyRaw, vec3f(dot(skyRaw, vec3f(0.30, 0.55, 0.15))), 0.50) * mix(0.60, 0.62, day);
  let bounce = vec3f(0.06, 0.17, 0.22) * max(-n.y, 0.0) * 0.4 * (1.0 - night * 0.8);
  let moon = max(dot(n, normalize(vec3f(0.24, 0.48, 0.55))), 0.0);
  let direct = mix(vec3f(1.72, 1.06, 0.62), vec3f(1.62, 1.52, 1.34), day) * ndotl * shade * (1.0 - night);
  let moonlight = vec3f(0.13, 0.17, 0.24) * (moon + 0.35) * night;
  let light = ambient + bounce + direct + moonlight;
  var lit = albedo * light;

  // Paint keeps the colour the builder picked, even in low orange light
  if (!isLand && mat == 5) {
    lit = mix(lit, albedo * dot(light, vec3f(0.30, 0.50, 0.20)) * 1.25, 0.70);
  }
  // Sun through canvas and through needles
  if (mat == 2 && !isLand) {
    let back = pow(max(dot(-v, sun), 0.0), 2.5) * 0.70 + max(-dot(n, sun), 0.0) * 0.42;
    lit += albedo * mix(vec3f(1.35, 0.72, 0.34), vec3f(1.1, 1.0, 0.82), day) * back * (1.0 - cloth * 0.4) * (1.0 - night);
  }
  if (mat == 6) {
    lit += albedo * vec3f(0.9, 0.85, 0.35) * pow(max(dot(-v, sun), 0.0), 3.0) * 0.8 * shade * (1.0 - night) * (1.0 - snow);
  }

  let h = normalize(sun + v);
  var gloss = vec2f(24.0, 0.05);
  if (mat == 3) { gloss = vec2f(110.0, 1.6); }
  if (mat == 5 && !isLand) { gloss = vec2f(60.0, 0.30); }
  if (mat == 0 && !isLand) { gloss = vec2f(36.0, 0.18); }
  if (mat == 7) { gloss = vec2f(30.0, 0.16); }
  lit += mix(vec3f(1.45, 0.95, 0.58), vec3f(1.35, 1.28, 1.15), day) * pow(max(dot(n, h), 0.0), gloss.x) * gloss.y * shade * (1.0 - night);
  if (mat == 3) { lit += skyColor(reflect(-v, n), u.sunDir) * albedo * 0.55; }

  // Fresh, unpainted plank at the working edge
  if (u.reveal.x > 0.5 && u.reveal.x < 1.5) {
    let edge = smoothstep(u.reveal.y - 0.055, u.reveal.y - 0.01, local.y);
    lit = mix(lit, vec3f(0.86, 0.60, 0.33) * (0.35 + ndotl * shade) * (1.0 - night * 0.8), edge);
  }

  return vec4f(mix(lit, horizonCol, haze), 1.0);
}
