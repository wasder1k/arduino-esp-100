from PIL import Image, ImageDraw, ImageFont
import sys
src, dst = sys.argv[1], sys.argv[2]
step = int(sys.argv[3]) if len(sys.argv) > 3 else 50
box = None
if len(sys.argv) > 7:
    box = tuple(int(v) for v in sys.argv[4:8])
im = Image.open(src).convert('RGB')
if box:
    im = im.crop(box)
d = ImageDraw.Draw(im)
W, H = im.size
try:
    font = ImageFont.truetype('arial.ttf', 13)
except Exception:
    font = ImageFont.load_default()
offx, offy = (box[0], box[1]) if box else (0, 0)
for x in range(0, W, step):
    d.line([(x, 0), (x, H)], fill=(255, 60, 30), width=1)
    d.text((x + 2, 2), str(x + offx), fill=(255, 255, 0), font=font)
for y in range(0, H, step):
    d.line([(0, y), (W, y)], fill=(255, 60, 30), width=1)
    d.text((2, y + 1), str(y + offy), fill=(255, 255, 0), font=font)
im.save(dst, quality=85)
print(dst, im.size)
