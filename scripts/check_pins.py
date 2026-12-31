# Временный скрипт проверки разметки пинов: рисует кружки+подписи и сохраняет превью.
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = r'C:\Users\User\AppData\Local\Temp\gigatool\pins_work'
IMG = os.path.join(BASE, 'assets', 'img')

items = [
    ('board_top', 'nodemcu-top.jpg', True),
    ('board_bottom', 'nodemcu-bottom.jpg', True),
    ('dht11', 'dht11.jpg', False),
    ('rc522', 'rc522.jpg', False),
    ('touch_ttp223', 'ttp223.jpg', False),
    ('relay', 'relay.jpg', False),
    ('max7219', 'max7219.jpg', False),
    ('matrix8x8', 'matrix8x8.jpg', False),
    ('sg90', 'sg90.jpg', False),
    ('ir_obstacle', 'ir_obstacle.jpg', False),
    ('seg7_3641as', 'seg7_3641as.jpg', False),
    ('lcd1602', 'lcd1602.jpg', False),
    ('led', 'led.jpg', False),
    ('resistor', 'resistor.jpg', False),
    ('capacitor', 'capacitor.jpg', False),
    ('inmp441', 'inmp441.jpg', False),
    ('tft18', 'tft18.jpg', False),
]

with open(os.path.join(BASE, 'scripts', 'pins.json'), encoding='utf-8') as f:
    data = json.load(f)

try:
    font = ImageFont.truetype('arialbd.ttf', 16)
    font_s = ImageFont.truetype('arial.ttf', 14)
except Exception:
    font = font_s = ImageFont.load_default()

for key, fname, is_board in items:
    if is_board:
        side = key.split('_')[1]
        d = data['board']['esp8266'][side]
    else:
        d = data['modules'][key]
    r = d.get('r', round(d['w'] * 0.028))
    im = Image.open(os.path.join(IMG, fname)).convert('RGB')
    assert im.size == (d['w'], d['h']), (key, im.size, d['w'], d['h'])
    dr = ImageDraw.Draw(im)
    for name, (x, y) in d['pins'].items():
        dr.ellipse([x - r, y - r, x + r, y + r], outline=(255, 0, 0), width=2)
        dr.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(0, 255, 255))
        tx, ty = x + r + 2, y - 8
        if tx > d['w'] - 30:
            tx = x - r - 8 * len(name) - 4
        dr.text((tx, ty), name, fill=(255, 255, 0), font=font, stroke_width=2, stroke_fill=(0, 0, 0))
    scale = min(1.0, 700.0 / max(im.size))
    if key in ('tft18', 'seg7_3641as', 'matrix8x8', 'rc522', 'max7219', 'lcd1602', 'sg90', 'ir_obstacle', 'relay', 'inmp441', 'led', 'resistor', 'capacitor'):
        scale = 700.0 / max(im.size)
    if scale != 1.0:
        im = im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS)
    out = os.path.join(OUT, 'check_%s.jpg' % key)
    im.save(out, quality=90)
    print(out, im.size, len(d['pins']), 'pins, r=%s' % r)
