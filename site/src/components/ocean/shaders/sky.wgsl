// Shared by the skydome and the water reflection.
// Sun height drives the light. The existing presets (5.5-9.5 degrees) sit between both ramps, so they are unchanged.
export fn dayAmount(sunDir: vec3f) -> f32 {
  return smoothstep(0.17, 0.44, normalize(sunDir).y);
}

export fn nightAmount(sunDir: vec3f) -> f32 {
  return 1.0 - smoothstep(-0.19, 0.05, normalize(sunDir).y);
}

export fn skyColor(dir: vec3f, sunDir: vec3f) -> vec3f {
  let d = normalize(dir);
  let sun = normalize(sunDir);

  let up = clamp(d.y, 0.0, 1.0);
  // Crisp Nordic Skärgård late-afternoon golden sun over cool Baltic cobalt sky
  let day = dayAmount(sunDir);
  let night = nightAmount(sunDir);
  var horizon = mix(vec3f(1.12, 0.54, 0.29), vec3f(0.52, 0.80, 1.06), day);
  var zenith = mix(vec3f(0.06, 0.14, 0.28), vec3f(0.06, 0.25, 0.68), day);
  horizon = mix(horizon, vec3f(0.085, 0.13, 0.21), night);
  zenith = mix(zenith, vec3f(0.010, 0.020, 0.055), night);
  var col = mix(horizon, zenith, pow(up, 0.55));

  let band = exp(-abs(d.y) * 6.5);
  col += vec3f(0.42, 0.18, 0.06) * band * (1.0 - 0.85 * day) * (1.0 - night);
  let below = clamp(-d.y, 0.0, 1.0);
  col = mix(col, mix(vec3f(0.14, 0.11, 0.12), vec3f(0.02, 0.03, 0.05), night), below * 0.75);

  let m = max(dot(d, sun), 0.0) * (1.0 - night);
  col += vec3f(1.35, 0.62, 0.24) * pow(m, 12.0) * 0.55;
  col += vec3f(1.5, 0.85, 0.42) * pow(m, 170.0) * 1.5;
  let disk = smoothstep(0.9993, 0.9997, m);
  col += vec3f(1.7, 1.05, 0.6) * disk * 4.5;

  // Moon, low over the outer skerries, so the water carries its reflection.
  let mm = max(dot(d, normalize(vec3f(0.21, 0.29, -0.93))), 0.0);
  col += vec3f(0.30, 0.38, 0.50) * pow(mm, 60.0) * 0.55 * night;
  col += vec3f(1.5, 1.6, 1.7) * smoothstep(0.99935, 0.9996, mm) * 1.6 * night;

  return col;
}
