// Sculpted 3D sailing vessels riding the live WebGPU FFT ocean displacement field.

import { skyColor } from "./sky.wgsl";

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
}

@group(0) @binding(0) var<uniform> u: ShipUniform;
@group(0) @binding(1) var disp: texture_2d<f32>;
@group(0) @binding(2) var dispSamp: sampler;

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
}

fn rotateY(v: vec3f, angle: f32) -> vec3f {
  let c = cos(angle);
  let s = sin(angle);
  return vec3f(v.x * c + v.z * s, v.y, -v.x * s + v.z * c);
}

fn rotatePitchRoll(v: vec3f, pitch: f32, roll: f32) -> vec3f {
  // Roll around X (bow-stern axis), Pitch around Z (port-starboard axis)
  let cr = cos(roll);
  let sr = sin(roll);
  let p1 = vec3f(v.x, v.y * cr - v.z * sr, v.y * sr + v.z * cr);
  let cp = cos(pitch);
  let sp = sin(pitch);
  return vec3f(p1.x * cp - p1.y * sp, p1.x * sp + p1.y * cp, p1.z);
}

@vertex fn vs_main(input: VIn) -> VOut {
  // Heading direction on XZ plane (local +X is bow, +Z is starboard)
  let fwdXZ = vec2f(cos(u.heading), -sin(u.heading));
  let rightXZ = vec2f(sin(u.heading), cos(u.heading));

    var localPos = input.position;
  var localNorm = input.normal;

  let dispCenter = sampleOceanDisp(u.shipXZ);
  let spanBow = 0.85 * u.shipScale;
  let spanBeam = 0.34 * u.shipScale;

  var worldPos: vec3f;
  var worldNorm: vec3f;
  var waterY: f32 = 0.0;

  if (u.isStaticIsland > 0.5) {
    // Grounded archipelago skerry, sjöbod timber, pine canopy, or coastal lighthouse:
    // firmly anchored to seabed without hull pitch/roll.
    let islandScaled = localPos * u.shipScale;
    let islandWorldOffset = rotateY(islandScaled, u.heading);
    worldNorm = normalize(rotateY(localNorm, u.heading));
    worldPos = vec3f(u.shipXZ.x, u.draftOffset, u.shipXZ.y) + islandWorldOffset;
    waterY = dispCenter.y;
  } else {
    let hBow = sampleOceanDisp(u.shipXZ + fwdXZ * spanBow).y;
    let hStern = sampleOceanDisp(u.shipXZ - fwdXZ * spanBow).y;
    let hStar = sampleOceanDisp(u.shipXZ + rightXZ * spanBeam).y;
    let hPort = sampleOceanDisp(u.shipXZ - rightXZ * spanBeam).y;

    let pitchAngle = clamp(atan2(hBow - hStern, spanBow * 2.0) * 0.65, -0.22, 0.22);
    let rollAngle = clamp(atan2(hStar - hPort, spanBeam * 2.0) * 0.55 + 0.055, -0.24, 0.24);

    // Cloth wind-breathing & pennant flutter
    if (input.matInfo.y >= 1.9) {
      let tDist = input.matInfo.y - 2.0;
      let wave = sin(u.time * 7.2 - tDist * 5.0 + u.shipXZ.x * 0.2) * 0.05 * tDist;
      localPos.z += wave;
      localPos.y += cos(u.time * 5.4 - tDist * 4.0) * 0.015 * tDist;
    } else if (input.matInfo.y > 0.02) {
      let breath = sin(u.time * 1.45 + u.shipXZ.x * 0.1 + localPos.y * 1.8) * 0.028 * input.matInfo.y;
      localPos += normalize(localNorm + vec3f(0.0001)) * breath;
    }

    let pitchedPos = rotatePitchRoll(localPos * u.shipScale, pitchAngle, rollAngle);
    let pitchedNorm = rotatePitchRoll(localNorm, pitchAngle, rollAngle);

    let worldOffset = rotateY(pitchedPos, u.heading);
    worldNorm = normalize(rotateY(pitchedNorm, u.heading));

    let waterCenter = vec3f(
      u.shipXZ.x + dispCenter.x,
      dispCenter.y + u.draftOffset * u.shipScale,
      u.shipXZ.y + dispCenter.z
    );
    worldPos = waterCenter + worldOffset;
    waterY = dispCenter.y;
  }

  var out: VOut;
  out.clip = u.viewProj * vec4f(worldPos, 1.0);
  out.world = worldPos;
  out.normal = worldNorm;
  out.color = input.color;
  out.matInfo = input.matInfo;
  out.waterY = waterY;
  return out;
}

@fragment fn fs_main(
  @location(0) world: vec3f,
  @location(1) normal: vec3f,
  @location(2) color: vec3f,
  @location(3) matInfo: vec2f,
  @location(4) waterY: f32,
) -> @location(0) vec4f {
  let v = normalize(u.camPos - world);
  let sun = normalize(u.sunDir);
  var n = normalize(normal);
  if (dot(n, v) < 0.0) {
    n = -n;
  }

  let matKind = matInfo.x;
  let dist = length(u.camPos - world);

  // Emissive cabin / mast / rotating coastal lighthouse lantern
  if (matKind > 3.5 && matKind < 4.5) {
    let dir = normalize(world - u.camPos);
    let horizonCol = skyColor(normalize(vec3f(dir.x, 0.04, dir.z)), u.sunDir);
    let fog = smoothstep(u.worldSize * 0.42, u.worldSize * 0.62, dist);
    var glowCol = color;
    if (u.isStaticIsland > 0.5 && matInfo.y > 0.5) {
      // Lighthouse beacon pulse (Fyrkaraktär)
      let pulse = 0.38 + 0.85 * pow(max(sin(u.time * 1.6), 0.0), 3.0);
      glowCol *= pulse;
    }
    return vec4f(mix(glowCol, horizonCol, fog), 1.0);
  }

  let ndotl = max(dot(n, sun), 0.0);
  let ambientBoost = select(0.34, 0.44, u.isStaticIsland > 0.5);
  let skyAmbient = skyColor(normalize(vec3f(n.x, max(n.y, 0.12), n.z)), u.sunDir) * ambientBoost;
  let waterBounce = vec3f(0.06, 0.17, 0.22) * max(-n.y, 0.0) * 0.4;
  let sunLight = vec3f(1.52, 0.96, 0.58) * ndotl;

  var baseCol = color;
  if (u.isStaticIsland < 0.5) {
    // Blend project guild accent subtly into dark hull sheer & pennants
    if (matKind < 0.5) {
      baseCol = mix(baseCol, baseCol * u.hullAccent * 1.4, 0.25);
      let wet = 1.0 - smoothstep(-0.3, 1.4, world.y - waterY);
      baseCol *= mix(1.0, 0.45, wet);
    } else if (matKind > 4.5) {
      baseCol = mix(baseCol, u.hullAccent, 0.85);
    }
  } else if (matKind < 0.5) {
    // Wet wave-washed coastal Baltic granite along shoreline
    let wetRock = 1.0 - smoothstep(-0.4, 1.6, world.y - waterY);
    baseCol *= mix(1.0, 0.52, wetRock);
  }

  var lit = baseCol * (skyAmbient + waterBounce + sunLight);

  // Backlit canvas sail subsurface scattering (ships only)
  if (u.isStaticIsland < 0.5 && matKind > 1.5 && matKind < 2.5) {
    let backScatter = pow(max(dot(-v, sun), 0.0), 2.5) * 0.55;
    let wrapDiff = max(dot(n, sun) * 0.5 + 0.5, 0.0) * 0.25;
    lit += baseCol * vec3f(1.3, 0.68, 0.32) * (backScatter + wrapDiff);
  }

  // Brass, copper cupola, wet granite & wet wood specular
  let h = normalize(sun + v);
  let shininess = select(28.0, 120.0, matKind > 2.5 && matKind < 3.5);
  let specStrength = select(0.16, 1.25, matKind > 2.5 && matKind < 3.5);
  let wetBonus = select(0.0, 0.28, matKind < 0.5);
  let spec = pow(max(dot(n, h), 0.0), shininess) * (specStrength + wetBonus);
  lit += vec3f(1.45, 0.95, 0.58) * spec;

  // Match ocean horizon fog
  let dir = normalize(world - u.camPos);
  let horizonCol = skyColor(normalize(vec3f(dir.x, 0.04, dir.z)), u.sunDir);
  let fog = smoothstep(u.worldSize * 0.42, u.worldSize * 0.62, dist);
  let col = mix(lit, horizonCol, fog);

  return vec4f(col, 1.0);
}
