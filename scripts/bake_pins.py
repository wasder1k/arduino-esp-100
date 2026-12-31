# Вжигает кружки и подписи пинов в растровые фото (assets/img/annotated/*.jpg).
# Исходники в assets/img не изменяются. Координаты берутся из scripts/pins.json.
import json
import math
import os
import sys
from PIL import Image, ImageDraw, ImageFont

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_DIR = os.path.join(BASE, 'assets', 'img')
OUT_DIR = os.path.join(IMG_DIR, 'annotated')
PINS_JSON = os.path.join(BASE, 'scripts', 'pins.json')

SS = 2  # суперсэмплинг векторного слоя
ORANGE = (255, 90, 46, 255)       # #ff5a2e
DARK = (20, 20, 24, 255)
WHITE = (255, 255, 255, 255)
MAX_BYTES = 250 * 1024

FONT_PATHS = [
    r'C:\Windows\Fonts\arialbd.ttf',
    'arialbd.ttf',
    r'C:\Windows\Fonts\DejaVuSans-Bold.ttf',
]

ITEMS = [
    ('board_top', 'nodemcu-top.jpg', 'board_top'),
    ('board_bottom', 'nodemcu-bottom.jpg', 'board_bottom'),
    ('dht11', 'dht11.jpg', 'module'),
    ('rc522', 'rc522.jpg', 'module'),
    ('touch_ttp223', 'ttp223.jpg', 'module'),
    ('relay', 'relay.jpg', 'module'),
    ('max7219', 'max7219.jpg', 'module'),
    ('matrix8x8', 'matrix8x8.jpg', 'module'),
    ('sg90', 'sg90.jpg', 'module'),
    ('ir_obstacle', 'ir_obstacle.jpg', 'module'),
    ('seg7_3641as', 'seg7_3641as.jpg', 'module'),
    ('lcd1602', 'lcd1602.jpg', 'module'),
    ('led', 'led.jpg', 'module'),
    ('resistor', 'resistor.jpg', 'module'),
    ('capacitor', 'capacitor.jpg', 'module'),
    ('inmp441', 'inmp441.jpg', 'module'),
    ('tft18', 'tft18.jpg', 'module'),
]

# Индивидуальные ограничения радиуса (в пикселях исходника)
R_HINT_OVERRIDE = {
    'board_top': 5.5,
    'board_bottom': 5.5,
    'lcd1602': 5.0,
}
# Жёстко заданный радиус (без автоподжима) для отдельных фото
R_FIXED = {
    'matrix8x8': 2.6,
    'led': 13.0,
}
# Расширение холста цветом края: (слева, справа) в пикселях исходника
CANVAS_PAD = {
    'board_bottom': (64, 64),
}


def load_font_path():
    for p in FONT_PATHS:
        try:
            ImageFont.truetype(p, 20)
            return p
        except Exception:
            continue
    return None


FONT_PATH = load_font_path()
_MEASURE_FONT = ImageFont.truetype(FONT_PATH, 100) if FONT_PATH else ImageFont.load_default()


def text_width(text, size):
    try:
        return _MEASURE_FONT.getlength(text) * size / 100.0
    except Exception:
        return len(text) * size * 0.6


def label_rect(lbl):
    w = text_width(lbl['text'], lbl['font'])
    h = lbl['font'] * 0.82
    x, y = lbl['x'], lbl['y']
    a = lbl['anchor']
    if a[0] == 'm':
        x0, x1 = x - w / 2.0, x + w / 2.0
    elif a[0] == 'l':
        x0, x1 = x, x + w
    else:
        x0, x1 = x - w, x
    if a[1] == 'm':
        y0, y1 = y - h / 2.0, y + h / 2.0
    else:
        y0, y1 = y, y + h
    return (x0, y0, x1, y1)


def compute_radius(key, d, pins):
    w = d['w']
    if key in R_FIXED:
        return R_FIXED[key], R_FIXED[key]
    if key in R_HINT_OVERRIDE:
        hint = R_HINT_OVERRIDE[key]
    else:
        hint = d.get('r', round(w * 0.028))
    pts = list(pins.values())
    if len(pts) > 1:
        md = 1e9
        for i in range(len(pts)):
            for j in range(i + 1, len(pts)):
                dist = math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1])
                if dist < md:
                    md = dist
        r = min(hint, 0.45 * md)
        # радиус с учётом тёмного ореола: внешний край кружка <= 0.45*md
        for _ in range(2):
            _, halo = circle_style(r)
            r = min(r, max(2.8, 0.45 * md - halo))
    else:
        r = hint
    return max(2.8, r), hint


def circle_style(r):
    ring_t = max(1.15, min(3.2, r * 0.24))
    halo = max(0.45, min(1.4, r * 0.12))
    return ring_t, halo


def spread_row(names, region_left, region_right, y, font_src, min_gap=4.0):
    """Возвращает центры подписей в одном горизонтальном ряду с равномерным заполнением."""
    widths = [text_width(n, font_src) for n in names]
    total = sum(widths)
    n = len(names)
    span = region_right - region_left
    if n == 1:
        return [(region_left + region_right) / 2.0]
    gap = (span - total) / (n - 1)
    if gap < min_gap:
        # не влезает с желаемым зазором — прижимаем к левому краю с min_gap
        gap = min_gap
    x = region_left
    centers = []
    for wd in widths:
        centers.append(x + wd / 2.0)
        x += wd + gap
    # если всё же вылезло вправо — сдвигаем весь ряд
    overflow = x - gap - region_right
    if overflow > 0:
        centers = [c - overflow / 2.0 for c in centers]
    return centers


def make_labels(key, d, pins, r):
    """Возвращает список подписей: text, x, y, anchor, font(px исходника), leader(bool)."""
    w, h = d['w'], d['h']
    labels = []

    def add(text, x, y, anchor, font, leader=False, plate=False):
        labels.append(dict(text=text, x=x, y=y, anchor=anchor, font=font, leader=leader, plate=plate))

    if key == 'board_top':
        font = 15
        gap = 6.5
        for name, (x, y) in pins.items():
            if x < w / 2.0:
                add(name, x - r - gap, y, 'rm', font)
            else:
                add(name, x + r + gap, y, 'lm', font)

    elif key == 'board_bottom':
        font = 14
        gap = 5.0
        # холст расширен полями: подписи вынесены в поля снаружи платы
        for name, (x, y) in pins.items():
            if x < w / 2.0:
                add(name, x - r - gap, y, 'rm', font)
            else:
                add(name, x + r + gap, y, 'lm', font)

    elif key == 'dht11':
        font = 18
        for name, (x, y) in pins.items():
            add(name, x - r - 6, y - 24, 'rm', font, leader=True)

    elif key == 'rc522':
        font = 14
        # два яруса подписей под плотным верхним рядом пинов
        tier_a = [('SDA', 44), ('MOSI', 86), ('IRQ', 126), ('RST', 162)]
        tier_b = [('SCK', 52), ('MISO', 94.5), ('GND', 137.5), ('3.3V', 177.5)]
        for name, cx in tier_a:
            if name in pins:
                add(name, cx, 54, 'mm', font, leader=True, plate=True)
        for name, cx in tier_b:
            if name in pins:
                add(name, cx, 92, 'mm', font, leader=True, plate=True)

    elif key == 'touch_ttp223':
        font = 16
        for name, (x, y) in pins.items():
            add(name, x, y - r - 17, 'mm', font)

    elif key == 'relay':
        font = 15
        gap = 6
        for name, (x, y) in pins.items():
            if x < w / 2.0:
                add(name, x - r - gap, y, 'rm', font)
            else:
                add(name, x + r + gap, y, 'lm', font)

    elif key == 'max7219':
        font = 14
        # подписи в белом поле слева, чуть выше собственной ножки
        for name, (x, y) in pins.items():
            add(name, x - r - 4, y - 9, 'rm', font, leader=True)

    elif key == 'matrix8x8':
        rnames = sorted([n for n in pins if n.startswith('R')], key=lambda s: int(s[1:]))
        cnames = sorted([n for n in pins if n.startswith('C')], key=lambda s: int(s[1:]))
        # правая колонка для R1..R8
        ymid = sum(pins[n][1] for n in rnames) / len(rnames)
        y0 = ymid - 16.0 * (len(rnames) - 1) / 2.0
        for i, n in enumerate(rnames):
            add(n, 389, y0 + i * 16.0, 'mm', 13, leader=True)
        # левая колонка C1..C8 в белом коридоре между модулями
        ymid = sum(pins[n][1] for n in cnames) / len(cnames)
        y0 = ymid - 14.5 * (len(cnames) - 1) / 2.0
        for i, n in enumerate(cnames):
            add(n, 220, y0 + i * 14.5, 'mm', 12, leader=True)

    elif key == 'sg90':
        font = 13
        gap = 5
        for name, (x, y) in pins.items():
            add(name, x - r - gap, y, 'rm', font)

    elif key == 'ir_obstacle':
        font = 14
        pos = {
            'OUT': (106, 392),
            'VCC': (158, 392),
            'GND': (134, 410),
        }
        for name, (x, y) in pins.items():
            lx, ly = pos.get(name, (x, y + r + 14))
            add(name, lx, ly, 'mm', font, leader=True)

    elif key == 'seg7_3641as':
        font = 14
        step = 15.0
        left = ['1', '2', '3', '4', '5', '6']
        right = ['7', '8', '9', '10', '11', '12']
        ymid = sum(pins[n][1] for n in left) / len(left)
        y0 = ymid - step * (len(left) - 1) / 2.0
        for i, n in enumerate(left):
            add(n, 32, y0 + i * step, 'mm', font, leader=True)
        ymid = sum(pins[n][1] for n in right) / len(right)
        y0 = ymid - step * (len(right) - 1) / 2.0
        for i, n in enumerate(right):
            add(n, 515, y0 + i * step, 'mm', font, leader=True)

    elif key == 'lcd1602':
        font = 15
        pos = {
            'GND': (22, 168),
            'VCC': (64, 151),
        }
        for name, (x, y) in pins.items():
            lx, ly = pos.get(name, (x + r + 6, y))
            add(name, lx, ly, 'mm', font, leader=True)

    elif key == 'led':
        font = 22
        for name, (x, y) in pins.items():
            if name == '+':
                add(name, x - r - 6, y, 'rm', font)
            else:
                add(name, x + r + 6, y, 'lm', font)

    elif key == 'resistor':
        font = 18
        for name, (x, y) in pins.items():
            add(name, x + r + 6, y, 'lm', font)

    elif key == 'capacitor':
        font = 18
        for name, (x, y) in pins.items():
            add(name, x + r + 6, y, 'lm', font)

    elif key == 'inmp441':
        font = 14
        pos = {
            'GND': (150, 204), 'VDD': (202, 204), 'SD': (254, 204),
            'L/R': (148, 346), 'WS': (193, 346), 'SCK': (240, 346),
        }
        for name, (x, y) in pins.items():
            lx, ly = pos.get(name, (x, y - r - 16))
            add(name, lx, ly, 'mm', font, leader=True)

    elif key == 'tft18':
        font = 14
        gap = 5
        for name, (x, y) in pins.items():
            add(name, x + r + gap, y, 'lm', font)

    return labels


def check_layout(key, d, pins, r, labels):
    warnings = []
    ring_t, halo = circle_style(r)
    rt = r + halo
    rects = [label_rect(l) for l in labels]
    # выход за кадр
    for lbl, rc in zip(labels, rects):
        if rc[0] < 0 or rc[1] < 0 or rc[2] > d['w'] or rc[3] > d['h']:
            warnings.append('label %s out of frame %s' % (lbl['text'], tuple(round(v, 1) for v in rc)))
    # пересечения подписей
    for i in range(len(rects)):
        for j in range(i + 1, len(rects)):
            a, b = rects[i], rects[j]
            if a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]:
                warnings.append('label overlap %s / %s' % (labels[i]['text'], labels[j]['text']))
    # подписи поверх чужих кружков
    for lbl, rc in zip(labels, rects):
        for pname, (px, py) in pins.items():
            if lbl['text'] == pname:
                continue
            nx = min(max(px, rc[0]), rc[2])
            ny = min(max(py, rc[1]), rc[3])
            if math.hypot(px - nx, py - ny) < rt + 1.0:
                warnings.append('label %s touches pin %s' % (lbl['text'], pname))
    # кружки друг на друге
    pts = list(pins.items())
    for i in range(len(pts)):
        for j in range(i + 1, len(pts)):
            (n1, (x1, y1)), (n2, (x2, y2)) = pts[i], pts[j]
            if math.hypot(x1 - x2, y1 - y2) < 2 * rt:
                warnings.append('circles overlap %s / %s' % (n1, n2))
    return warnings


def draw_annotation(im, d, pins, r, labels):
    src_w, src_h = d['w'], d['h']
    assert im.size == (src_w, src_h), (im.size, d['w'], d['h'])
    maxside = max(src_w, src_h)
    if maxside >= 1000:
        scale = 1.0
    else:
        scale = min(2.0, 900.0 / maxside)
    out_w = int(round(src_w * scale))
    out_h = int(round(src_h * scale))

    base = im.convert('RGB').resize((out_w, out_h), Image.LANCZOS)
    ov = Image.new('RGBA', (out_w * SS, out_h * SS), (0, 0, 0, 0))
    dr = ImageDraw.Draw(ov)
    K = scale * SS
    ring_t, halo = circle_style(r)
    rt = r + halo

    # 1) линии-выноски
    for lbl in labels:
        if not lbl['leader']:
            continue
        rc = label_rect(lbl)
        # владелец выноски — пин с тем же именем, иначе ближайший
        if lbl['text'] in pins:
            px, py = pins[lbl['text']]
        else:
            best = None
            for pname, (px2, py2) in pins.items():
                nx2 = min(max(px2, rc[0]), rc[2])
                ny2 = min(max(py2, rc[1]), rc[3])
                dd = math.hypot(px2 - nx2, py2 - ny2)
                if best is None or dd < best[0]:
                    best = (dd, px2, py2)
            _, px, py = best
        nx = min(max(px, rc[0]), rc[2])
        ny = min(max(py, rc[1]), rc[3])
        dx, dy = nx - px, ny - py
        dist = math.hypot(dx, dy)
        if dist < 1e-6:
            continue
        ux, uy = dx / dist, dy / dist
        sx, sy = px + ux * (rt + 1.0), py + uy * (rt + 1.0)
        ex, ey = nx - ux * 1.2, ny - uy * 1.2
        dr.line([(sx * K, sy * K), (ex * K, ey * K)],
                fill=DARK, width=max(1, int(round(2.4 * K))))
        dr.line([(sx * K, sy * K), (ex * K, ey * K)],
                fill=ORANGE, width=max(1, int(round(1.2 * K))))

    # 2) кружки
    for name, (x, y) in pins.items():
        # тёмная подложка-обводка шире оранжевого кольца
        dr.ellipse(
            [(x - r - halo) * K, (y - r - halo) * K, (x + r + halo) * K, (y + r + halo) * K],
            outline=DARK, width=max(1, int(round((ring_t + 2 * halo) * K))))
        dr.ellipse(
            [(x - r) * K, (y - r) * K, (x + r) * K, (y + r) * K],
            outline=ORANGE, width=max(1, int(round(ring_t * K))))

    # 3) подписи
    for lbl in labels:
        fsize = max(8, int(round(lbl['font'] * K)))
        if FONT_PATH:
            font = ImageFont.truetype(FONT_PATH, fsize)
        else:
            font = ImageFont.load_default()
        stroke = max(2, int(round(lbl['font'] * 0.13 * K)))
        if lbl.get('plate'):
            x0, y0, x1, y1 = label_rect(lbl)
            pad = 3.2
            dr.rounded_rectangle(
                [(x0 - pad) * K, (y0 - pad) * K, (x1 + pad) * K, (y1 + pad) * K],
                radius=3.5 * K, fill=(16, 18, 24, 255))
        dr.text((lbl['x'] * K, lbl['y'] * K), lbl['text'], font=font,
                fill=WHITE, anchor=lbl['anchor'],
                stroke_width=stroke, stroke_fill=DARK)

    ov_small = ov.resize((out_w, out_h), Image.LANCZOS)
    result = Image.alpha_composite(base.convert('RGBA'), ov_small).convert('RGB')
    return result, scale


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    with open(PINS_JSON, encoding='utf-8') as f:
        data = json.load(f)

    only = set(sys.argv[1:]) if len(sys.argv) > 1 else None
    for key, fname, kind in ITEMS:
        if only and key not in only:
            continue
        if kind == 'board_top':
            d = data['board']['esp8266']['top']
        elif kind == 'board_bottom':
            d = data['board']['esp8266']['bottom']
        else:
            d = data['modules'][key]
        src_path = os.path.join(IMG_DIR, fname)
        with Image.open(src_path) as src_im:
            im = src_im.convert('RGB')
            pins = d['pins']
            if key in CANVAS_PAD:
                pad_l, pad_r = CANVAS_PAD[key]
                w0, h0 = im.size
                if pad_l:
                    left_strip = im.crop((0, 0, 4, h0)).resize((pad_l, h0), Image.LANCZOS)
                if pad_r:
                    right_strip = im.crop((w0 - 4, 0, w0, h0)).resize((pad_r, h0), Image.LANCZOS)
                new_im = Image.new('RGB', (w0 + pad_l + pad_r, h0))
                if pad_l:
                    new_im.paste(left_strip, (0, 0))
                new_im.paste(im, (pad_l, 0))
                if pad_r:
                    new_im.paste(right_strip, (pad_l + w0, 0))
                im = new_im
                pins = {n: (x + pad_l, y) for n, (x, y) in pins.items()}
                d = dict(d)
                d['w'] = w0 + pad_l + pad_r
                d['h'] = h0
                d['pins'] = pins
            r, hint = compute_radius(key, d, pins)
            labels = make_labels(key, d, pins, r)
            warns = check_layout(key, d, pins, r, labels)
            res, scale = draw_annotation(im, d, pins, r, labels)
        out_path = os.path.join(OUT_DIR, fname)
        q = 85
        while True:
            res.save(out_path, quality=q, optimize=True, subsampling=1)
            size = os.path.getsize(out_path)
            if size <= MAX_BYTES or q <= 70:
                break
            q -= 5
        print('%-14s %-20s scale=%.3f out=%dx%d r=%.2f(hint %.1f) q=%d size=%.0fKB labels=%d %s' % (
            key, fname, scale, res.width, res.height, r, hint, q, size / 1024.0, len(labels),
            ('WARN: ' + '; '.join(warns)) if warns else 'OK'))


if __name__ == '__main__':
    main()
