import sys
from PIL import Image
import numpy as np

# Ищет яркие круглые площадки (пины) в заданных колонках фото: печатает центроиды по Y.
src = sys.argv[1]
x0, x1, y0, y1, thr = int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6])
im = Image.open(src).convert('L')
a = np.asarray(im)[y0:y1, x0:x1].astype(np.float32)

mask = a > thr
# connected components (4-neighborhood) простым BFS
h, w = mask.shape
lbl = np.zeros((h, w), dtype=np.int32)
cur = 0
blobs = []
for y in range(h):
    for x in range(w):
        if mask[y, x] and lbl[y, x] == 0:
            cur += 1
            stack = [(y, x)]
            lbl[y, x] = cur
            pts = []
            while stack:
                cy, cx = stack.pop()
                pts.append((cy, cx))
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and lbl[ny, nx] == 0:
                        lbl[ny, nx] = cur
                        stack.append((ny, nx))
            if 12 <= len(pts) <= 900:
                ys = [p[0] for p in pts]; xs = [p[1] for p in pts]
                blobs.append((sum(ys) / len(ys) + y0, sum(xs) / len(xs) + x0, len(pts)))
blobs.sort()
for b in blobs:
    print('y=%.1f x=%.1f area=%d' % b)
print('count', len(blobs))
