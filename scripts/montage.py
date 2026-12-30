from PIL import Image, ImageDraw, ImageFont
import sys, os

# usage: montage.py <dir> <out.jpg> [cols] [thumb]
d, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 3
thumb = int(sys.argv[4]) if len(sys.argv) > 4 else 360

files = sorted(f for f in os.listdir(d) if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')))
try:
    font = ImageFont.truetype('arial.ttf', 16)
except Exception:
    font = ImageFont.load_default()

rows = (len(files) + cols - 1) // cols
W, H = cols * thumb, rows * (thumb + 26)
sheet = Image.new('RGB', (W, H), (24, 26, 22))
dr = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    try:
        im = Image.open(os.path.join(d, f)).convert('RGB')
    except Exception as e:
        continue
    im.thumbnail((thumb - 8, thumb - 8))
    x = (i % cols) * thumb + (thumb - im.width) // 2
    y = (i // cols) * (thumb + 26) + (thumb - im.height) // 2
    sheet.paste(im, (x, y))
    dr.text(((i % cols) * thumb + 4, (i // cols) * (thumb + 26) + thumb + 2), f, fill=(255, 230, 120), font=font)
sheet.save(out, quality=85)
print(out, sheet.size, len(files), 'files')
