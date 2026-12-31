from PIL import Image, ImageDraw, ImageFont
import sys
# usage: gridzoom.py src dst scale step x0 y0 x1 y1
src, dst = sys.argv[1], sys.argv[2]
scale = float(sys.argv[3])
step = int(sys.argv[4])
x0, y0, x1, y1 = (int(v) for v in sys.argv[5:9])
im = Image.open(src).convert('RGB').crop((x0, y0, x1, y1))
im = im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS)
d = ImageDraw.Draw(im)
try:
    font = ImageFont.truetype('arial.ttf', 14)
except Exception:
    font = ImageFont.load_default()
W, H = im.size
startx = ((x0 + step - 1) // step) * step
starty = ((y0 + step - 1) // step) * step
for ox in range(startx, x1 + 1, step):
    x = int((ox - x0) * scale)
    d.line([(x, 0), (x, H)], fill=(255, 60, 30), width=1)
    d.text((x + 2, 2), str(ox), fill=(255, 255, 0), font=font)
for oy in range(starty, y1 + 1, step):
    y = int((oy - y0) * scale)
    d.line([(0, y), (W, y)], fill=(255, 60, 30), width=1)
    d.text((2, y + 1), str(oy), fill=(255, 255, 0), font=font)
im.save(dst, quality=88)
print(dst, im.size)
