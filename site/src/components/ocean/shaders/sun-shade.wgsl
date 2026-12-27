// For every ground cell: how high up the shadow reaches. Run once, then again only when the sun has moved.

const RES: i32 = 512;
const CELL: f32 = 300.0 / 512.0;

struct Sun {
  dir: vec3f,
  _pad: f32,
}

// x: ground height, y: height of whatever casts shadow there
@group(0) @binding(0) var<storage, read> casters: array<vec2f>;
// x: ground height, y: top of the shadow
@group(0) @binding(1) var<storage, read_write> field: array<vec2f>;
@group(0) @binding(2) var<uniform> sun: Sun;

@compute @workgroup_size(8, 8)
fn shade(@builtin(global_invocation_id) gid: vec3u) {
  let c = vec2i(gid.xy);
  if (c.x >= RES || c.y >= RES) { return; }
  let o = c.y * RES + c.x;
  let d = normalize(sun.dir);
  var top = -99.0;
  if (d.y > 0.015) {
    let flat2 = max(length(d.xz), 0.001);
    let step2 = d.xz / flat2 / CELL;
    let rise = d.y / flat2;
    var t = 1.3;
    for (var i = 0; i < 44; i++) {
      let q = vec2i(vec2f(c) + 0.5 + step2 * t);
      if (q.x < 0 || q.y < 0 || q.x >= RES || q.y >= RES) { break; }
      top = max(top, casters[q.y * RES + q.x].y - rise * t);
      t = t * 1.05 + 0.55;
    }
  }
  field[o] = vec2f(casters[o].x, top);
}
