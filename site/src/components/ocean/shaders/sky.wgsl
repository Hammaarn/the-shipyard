// Shared by the skydome and the water reflection.
export fn skyColor(dir: vec3f, sunDir: vec3f) -> vec3f {
  let d = normalize(dir);
  let sun = normalize(sunDir);

  let up = clamp(d.y, 0.0, 1.0);
  // Crisp Nordic Skärgård late-afternoon golden sun over cool Baltic cobalt sky
  let horizon = vec3f(1.12, 0.54, 0.29);
  let zenith = vec3f(0.06, 0.14, 0.28);
  var col = mix(horizon, zenith, pow(up, 0.55));

  let band = exp(-abs(d.y) * 6.5);
  col += vec3f(0.42, 0.18, 0.06) * band;
  let below = clamp(-d.y, 0.0, 1.0);
  col = mix(col, vec3f(0.14, 0.11, 0.12), below * 0.75);

  let m = max(dot(d, sun), 0.0);
  col += vec3f(1.35, 0.62, 0.24) * pow(m, 12.0) * 0.55;
  col += vec3f(1.5, 0.85, 0.42) * pow(m, 170.0) * 1.5;
  let disk = smoothstep(0.9993, 0.9997, m);
  col += vec3f(1.7, 1.05, 0.6) * disk * 4.5;

  return col;
}
