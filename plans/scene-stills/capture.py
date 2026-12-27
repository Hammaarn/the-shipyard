"""Takes the scene stills from /lab/stills. usage: capture.py <base url> <site folder> voyage|yard"""
import io
import pathlib
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

base, site, what = sys.argv[1:4]
PAINTS = ["falu", "baltic", "pine", "ochre"]
jobs = []
if what == "voyage":
    items = [(f"0-{l}-{s}", f"stop=0&light={l}" + ("&snow=1" if s == "snow" else "")) for l in ("night", "dusk", "day") for s in ("snow", "green")]
    items += [("1", "stop=1"), ("4", "stop=4")] + [(f"{n}-{p}", f"stop={n}&paint={p}") for n in (2, 3) for p in PAINTS]
    for size, vp, extra in [("wide", (1920, 1080), ""), ("tall", (780, 1688), "&tall=1")]:
        jobs += [(f"voyage/{n}-{size}", q + extra, vp) for n, q in items]
else:
    for t in ("sloop", "schooner", "galleon"):
        jobs += [(f"yard/{t}-{s}", f"type={t}&stage={s}", (1200, 1000)) for s in ("ribs", "planked")]
        jobs += [(f"yard/{t}-{s}-{p}", f"type={t}&stage={s}&paint={p}", (1200, 1000)) for s in ("painted", "rigged", "sea") for p in PAINTS]

out = pathlib.Path(site) / "public/scene"
total = done = 0
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True, args=["--headless=new", "--enable-unsafe-webgpu", "--use-angle=d3d11", "--ignore-gpu-blocklist"])
    pg = b.new_page()
    for name, q, vp in jobs:
        f = out / (name + ".webp")
        if f.exists():
            continue
        f.parent.mkdir(parents=True, exist_ok=True)
        pg.set_viewport_size({"width": vp[0], "height": vp[1]})
        pg.goto(f"{base}/lab/stills?{q}")
        pg.wait_for_selector('canvas[data-renderer="webgpu"]', state="attached", timeout=20000)
        pg.add_style_tag(content="nextjs-portal{display:none!important}")
        pg.wait_for_timeout(1350)
        im = Image.open(io.BytesIO(pg.screenshot())).convert("RGB")
        im.save(f, "WEBP", quality=76, method=6)
        total += f.stat().st_size
        done += 1
print(what, done, "new stills,", round(total / 1e6, 2), "MB")
