import sys
from PIL import Image
import numpy as np

# Ищет ряды/колонки пинов по яркости: lines.py src dir thr minfrac x0 y0 x1 y1
# dir=h -> строки (горизонтальные линии), dir=v -> столбцы (вертикальные линии)
src, dirn, thr, minfrac = sys.argv[1], sys.argv[2], int(sys.argv[3]), float(sys.argv[4])
x0, y0, x1, y1 = (int(v) for v in sys.argv[5:9])
a = np.asarray(Image.open(src).convert('L')).astype(np.float32)[y0:y1, x0:x1]
m = a > thr
prof = m.mean(axis=1 if dirn == 'h' else 0)
on = prof > minfrac
runs = []
start = None
for i, v in enumerate(list(on) + [False]):
    if v and start is None:
        start = i
    elif not v and start is not None:
        runs.append((start, i - 1))
        start = None
base = y0 if dirn == 'h' else x0
for (a0, a1) in runs:
    w = prof[a0:a1 + 1]
    idx = np.arange(a0, a1 + 1)
    c = float((idx * w).sum() / max(w.sum(), 1e-6)) + base
    print('%s %.1f (run %d..%d)' % ('y' if dirn == 'h' else 'x', c, a0 + base, a1 + base))
