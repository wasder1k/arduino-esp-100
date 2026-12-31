# Вжигает кружки и подписи пинов HC-SR04 в фото (516x385 -> 900x672).
# Исходник: assets/img/src/hc_sr04.jpg, результат: assets/img/hc_sr04.jpg
import os
from PIL import Image, ImageDraw, ImageFont

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(BASE, 'assets', 'img', 'src', 'hc_sr04.jpg')
DST = os.path.join(BASE, 'assets', 'img', 'hc_sr04.jpg')

ORANGE = (255, 90, 46, 255)
DARK = (20, 20, 24, 255)
WHITE = (255, 255, 255, 255)

# Координаты площадок (в пикселях исходника 516x385)
PINS = [
    ('VCC', 206, 280),
    ('TRIG', 240, 280),
    ('ECHO', 274, 280),
    ('GND', 306, 280),
]
R = 11
LABEL_Y = {'VCC': 168, 'ECHO': 168, 'TRIG': 196, 'GND': 196}

im = Image.open(SRC).convert('RGB')
S = 900.0 / im.width
im = im.resize((int(im.width * S), int(im.height * S)), Image.LANCZOS)
SS = 2  # суперсэмплинг оверлея
ov = Image.new('RGBA', (im.width * SS, im.height * SS), (0, 0, 0, 0))
d = ImageDraw.Draw(ov)


def font(size):
    for p in (r'C:\Windows\Fonts\arialbd.ttf', 'arialbd.ttf', r'C:\Windows\Fonts\DejaVuSans-Bold.ttf'):
        try:
            return ImageFont.truetype(p, size)
        except Exception:
            continue
    return ImageFont.load_default()


fs = int(round(15 * S * SS))
f = font(fs)

for name, x, y in PINS:
    cx, cy, rr = x * S * SS, y * S * SS, R * S * SS
    # тёмный ореол + оранжевое кольцо, внутренность прозрачная
    d.ellipse([cx - rr - 3 * SS, cy - rr - 3 * SS, cx + rr + 3 * SS, cy + rr + 3 * SS], outline=DARK, width=int(4 * SS))
    d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], outline=ORANGE, width=int(2.6 * SS))
    # подпись над пином (в два яруса, чтобы не слипались)
    ly = LABEL_Y[name] * S * SS
    bb = d.textbbox((0, 0), name, font=f, stroke_width=int(1.6 * SS))
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    tx = cx - tw / 2 - bb[0]
    ty = ly - th / 2 - bb[1]
    d.text((tx, ty), name, font=f, fill=WHITE, stroke_width=int(1.6 * SS), stroke_fill=DARK)
    # выноска от подписи к кружку
    y_from = ly + th / 2 + 2 * SS
    y_to = cy - rr - 4 * SS
    d.line([(cx, y_from), (cx, y_to)], fill=DARK, width=int(2.2 * SS))
    d.line([(cx, y_from), (cx, y_to)], fill=ORANGE, width=int(1.2 * SS))

ov = ov.resize(im.size, Image.LANCZOS)
im = Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB')
im.save(DST, quality=86)
print(DST, im.size, os.path.getsize(DST) // 1024, 'KB')
