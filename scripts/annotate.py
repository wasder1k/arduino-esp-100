from PIL import Image, ImageDraw, ImageFont
import sys

# usage: annotate.py src dst x0 y0 x1 y1 scale step
src, dst = sys.argv[1], sys.argv[2]
x0, y0, x1, y1 = (int(v) for v in sys.argv[3:7])
scale = float(sys.argv[7])
step = int(sys.argv[8])

im = Image.open(src).convert('RGB').crop((x0, y0, x1, y1))
im = im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS)
d = ImageDraw.Draw(im)
try:
    font = ImageFont.truetype('arial.ttf', 16)
except Exception:
    font = ImageFont.load_default()

# grid in original-image coordinates
gx = (x0 // step + 1) * step
while gx < x1:
    sx = int((gx - x0) * scale)
    d.line([(sx, 0), (sx, im.height)], fill=(255, 60, 30), width=1)
    d.text((sx + 2, 2), str(gx), fill=(255, 255, 0), font=font)
    d.text((sx + 2, im.height - 20), str(gx), fill=(255, 255, 0), font=font)
    gx += step
gy = (y0 // step + 1) * step
while gy < y1:
    sy = int((gy - y0) * scale)
    d.line([(0, sy), (im.width, sy)], fill=(255, 60, 30), width=1)
    d.text((2, sy + 1), str(gy), fill=(255, 255, 0), font=font)
    d.text((im.width - 46, sy + 1), str(gy), fill=(255, 255, 0), font=font)
    gy += step

im.save(dst, quality=88)
print(dst, im.size)
