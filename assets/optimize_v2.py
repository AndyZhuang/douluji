"""Compress new luye_XX.png -> luye_XX.jpg in place."""
import os
from PIL import Image

SRC = r"C:\Users\P1\Desktop\youyou\douluji\assets\artworks"
MAX_DIM = 1600
QUALITY = 85

os.chdir(SRC)
files = [f for f in os.listdir(".") if f.startswith("luye_") and f.endswith(".png")]
files.sort()
for f in files:
    img = Image.open(f).convert("RGB")
    w, h = img.size
    scale = min(1.0, MAX_DIM / max(w, h))
    if scale < 1.0:
        img = img.resize((int(w * scale), int(h * scale)), Image.LANCZOS)
    out = f.replace(".png", ".jpg")
    img.save(out, "JPEG", quality=QUALITY, optimize=True, progressive=True)
    print(f"{f}  ({w}x{h})  ->  {out}  ({img.size[0]}x{img.size[1]})  {os.path.getsize(out)//1024} KB")
print("done")
