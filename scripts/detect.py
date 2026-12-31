import sys
from PIL import Image
import numpy as np

# Универсальный поиск структур по яркости:
# usage: detect.py src mode dir lo hi frac x0 y0 x1 y1 [gap]
# mode: 'in'  — считаем пиксели с яркостью в [lo, hi]
#       'low' — яркость < hi
# dir: 'h' — строки (ищем ряды), 'v' — столбцы
# печатает найденные центры пробегов
src, mode, dirn = sys.argv[1], sys.argv[2], sys.argv[3]
lo, hi, frac = int(sys.argv[4]), int(sys.argv[5]), float(sys.argv[6])
x0, y0, x1, y1 = (int(v) for v in sys.argv[7:11])
a = np.asarray(Image.open(src).convert('L')).astype(np.float32)[y0:y1, x0:x1]
if mode == 'in':
    m = (a >= lo) & (a <= hi)
elif mode == 'low':
    m = a < hi
else:
    m = a > lo
prof = m.mean(axis=1 if dirn == 'h' else 0)
on = prof > frac
runs = []
st = None
for i, v in enumerate(list(on) + [False]):
    if v and st is None:
        st = i
    elif not v and st is not None:
        runs.append((st, i - 1))
        st = None
base = y0 if dirn == 'h' else x0
for (a0, a1) in runs:
    w = prof[a0:a1 + 1]
    idx = np.arange(a0, a1 + 1)
    c = float((idx * w).sum() / max(w.sum(), 1e-6)) + base
    print('%s %.1f (run %d..%d, w=%d)' % ('y' if dirn == 'h' else 'x', c, a0 + base, a1 + base, a1 - a0 + 1))
