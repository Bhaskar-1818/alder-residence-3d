"""Convert raw 1600x1000 canvas captures (tools/gallery_plan3.json output) into the 13 project stills.
usage: python tools/build_renders.py <capture-dir>
Writes renders/*.jpg (quality 92) and public/renders/*.jpg (quality 85).
"""
import os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.environ.get("TEMP", "."), "opencode", "gallery3")

MAP = {
    "g_living": "room-living-room",
    "g_dining": "room-dining",
    "g_kitchen": "room-kitchen",
    "g_bed1": "room-master-bedroom",
    "g_bed2": "room-bedroom-2",
    "g_bed3": "room-bedroom-3",
    "g_bath1": "room-master-bath",
    "g_bath2": "room-bath",
    "hero_golden": "hero-golden-hour",
    "exterior_day": "exterior-day",
    "exterior_night": "exterior-night",
    "dollhouse": "interior-cutaway",
    "plan": "floor-plan",
}

for out_dir in (os.path.join(ROOT, "renders"), os.path.join(ROOT, "public", "renders")):
    os.makedirs(out_dir, exist_ok=True)

missing = 0
for src_name, out_name in MAP.items():
    p = os.path.join(SRC, src_name + "_canvas.png")
    if not os.path.exists(p):
        print("MISSING", p)
        missing += 1
        continue
    im = Image.open(p).convert("RGB")
    im.save(os.path.join(ROOT, "renders", out_name + ".jpg"), quality=92, optimize=True, progressive=True)
    im.save(os.path.join(ROOT, "public", "renders", out_name + ".jpg"), quality=85, optimize=True, progressive=True)
    print("wrote", out_name, im.size)

sys.exit(1 if missing else 0)
