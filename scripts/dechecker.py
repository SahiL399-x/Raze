"""
Strip a baked-in transparency checkerboard from a JPG and restore real alpha.
Approach: flood-fill from the four borders. Any pixel that is (a) low-saturation
(grayscale) AND (b) fairly bright, reachable from an edge, becomes transparent.
Interior dark subject pixels are never touched because the fill can't cross them.
Then trim to content bbox and add small margin.
"""
import sys
from collections import deque
from PIL import Image
import numpy as np

src, dst = sys.argv[1], sys.argv[2]
mode = sys.argv[3] if len(sys.argv) > 3 else "border"

im = Image.open(src).convert("RGB")
arr = np.asarray(im).astype(np.int16)
h, w, _ = arr.shape

r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
mx = np.maximum(np.maximum(r, g), b)
mn = np.minimum(np.minimum(r, g), b)
val = mx                      # brightness 0..255
sat = mx - mn                 # rough saturation (0 = pure gray)

# "checkerboard-like" = grayish and bright. Both checker shades qualify.
checker = (sat <= 32) & (val >= 150)

if mode == "global":
    # Remove ALL checker-like pixels (safe when subject is uniformly dark);
    # catches checker trapped inside enclosed regions like tripod legs.
    visited = checker.copy()
else:
 # Flood fill from all border pixels that are checker-like.
 visited = np.zeros((h, w), dtype=bool)
dq = deque()
for x in range(w):
    for y in (0, h - 1):
        if checker[y, x] and not visited[y, x]:
            visited[y, x] = True
            dq.append((y, x))
for y in range(h):
    for x in (0, w - 1):
        if checker[y, x] and not visited[y, x]:
            visited[y, x] = True
            dq.append((y, x))

while dq:
    y, x = dq.popleft()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        ny, nx = y + dy, x + dx
        if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and checker[ny, nx]:
            visited[ny, nx] = True
            dq.append((ny, nx))

alpha = np.where(visited, 0, 255).astype(np.uint8)

# Feather the edge by 1px to avoid a hard aliased cut.
out = np.dstack([arr.astype(np.uint8), alpha])
img = Image.fromarray(out, "RGBA")

# Trim to content bounding box + margin.
ys, xs = np.where(alpha > 0)
pad = 12
y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad, h - 1)
x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad, w - 1)
img = img.crop((x0, y0, x1 + 1, y1 + 1))

img.save(dst)
print(f"{dst}  {img.size}  transparent_px={(alpha==0).sum()}")
