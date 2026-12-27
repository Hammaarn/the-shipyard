// Procedural surface detail. Computed per pixel, so it never blurs up close.

export fn hash31(p: vec3f) -> f32 {
  var q = fract(p * vec3f(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

export fn vnoise(p: vec3f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  let x00 = mix(hash31(i), hash31(i + vec3f(1.0, 0.0, 0.0)), u.x);
  let x10 = mix(hash31(i + vec3f(0.0, 1.0, 0.0)), hash31(i + vec3f(1.0, 1.0, 0.0)), u.x);
  let x01 = mix(hash31(i + vec3f(0.0, 0.0, 1.0)), hash31(i + vec3f(1.0, 0.0, 1.0)), u.x);
  let x11 = mix(hash31(i + vec3f(0.0, 1.0, 1.0)), hash31(i + vec3f(1.0, 1.0, 1.0)), u.x);
  return mix(mix(x00, x10, u.y), mix(x01, x11, u.y), u.z);
}

export fn fbm(p: vec3f, octaves: i32) -> f32 {
  var sum = 0.0;
  var amp = 0.5;
  var q = p;
  for (var i = 0; i < octaves; i++) {
    sum += vnoise(q) * amp;
    q = q * 2.03 + vec3f(17.1, 9.2, 5.7);
    amp *= 0.5;
  }
  return sum;
}

// Value noise with its exact slope: xyz = gradient, w = value.
export fn vnoised(p: vec3f) -> vec4f {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  let du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
  let a = hash31(i);
  let b = hash31(i + vec3f(1.0, 0.0, 0.0));
  let c = hash31(i + vec3f(0.0, 1.0, 0.0));
  let d = hash31(i + vec3f(1.0, 1.0, 0.0));
  let e = hash31(i + vec3f(0.0, 0.0, 1.0));
  let g = hash31(i + vec3f(1.0, 0.0, 1.0));
  let h = hash31(i + vec3f(0.0, 1.0, 1.0));
  let k = hash31(i + vec3f(1.0, 1.0, 1.0));
  let k1 = b - a;
  let k2 = c - a;
  let k3 = e - a;
  let k4 = a - b - c + d;
  let k5 = a - c - e + h;
  let k6 = a - b - e + g;
  let k7 = -a + b + c - d + e - g - h + k;
  let value = a + k1 * u.x + k2 * u.y + k3 * u.z + k4 * u.x * u.y + k5 * u.y * u.z + k6 * u.z * u.x + k7 * u.x * u.y * u.z;
  let grad = du * vec3f(
    k1 + k4 * u.y + k6 * u.z + k7 * u.y * u.z,
    k2 + k5 * u.z + k4 * u.x + k7 * u.z * u.x,
    k3 + k6 * u.x + k5 * u.y + k7 * u.x * u.y,
  );
  return vec4f(grad, value);
}

// Layered detail. An octave smaller than a pixel is replaced by its average, so nothing flickers.
// freq is in cycles per metre, pixel is the size of one pixel on the surface in metres.
export fn detail(p: vec3f, freq: f32, octaves: i32, pixel: f32) -> vec4f {
  var sum = vec4f(0.0);
  var amp = 0.5;
  var f = freq;
  for (var i = 0; i < octaves; i++) {
    let keep = 1.0 - smoothstep(0.22, 0.65, f * pixel);
    if (keep <= 0.0) {
      sum.w += amp * 0.5;
    } else {
      let s = vnoised(p * f + vec3f(17.1, 9.2, 5.7) * f32(i + 1));
      sum += vec4f(s.xyz * f * amp * keep, mix(0.5, s.w, keep) * amp);
    }
    f *= 2.03;
    amp *= 0.5;
  }
  return sum;
}

// Tilts a normal by a height slope given in the same space.
export fn tilt(n: vec3f, slope: vec3f) -> vec3f {
  return normalize(n - (slope - n * dot(slope, n)));
}

// A thin line pattern that fades out before it can shimmer. Returns 1 on the line.
export fn seam(coord: f32, width: f32) -> f32 {
  let d = abs(fract(coord) - 0.5);
  let w = fwidth(coord);
  let line = 1.0 - smoothstep(width, width + max(w, 0.02), 0.5 - d);
  return line * (1.0 - smoothstep(0.25, 0.7, w));
}
