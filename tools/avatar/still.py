# The resting still (shown until WebGL starts, and instead of it with reduced motion) and its soft shadow.
# Usage: still.py layers.npz asset_dir
import sys, os
import numpy as np, cv2
from PIL import Image
L = np.load(sys.argv[1]); out = sys.argv[2]
r, h = L["rest"].astype(np.float64), L["head"].astype(np.float64)
ra, ha = r[..., 3], h[..., 3]
a = ha + ra * (1 - ha)
c = (h[..., :3] * ha[..., None] + r[..., :3] * (ra * (1 - ha))[..., None]) / np.maximum(a, 1e-4)[..., None]
k = a > 0.02; f = np.where(k[..., None], c, 0)
for _ in range(12):
    w = cv2.blur(k.astype(np.float32), (3, 3)); s = cv2.blur((f * k[..., None]).astype(np.float32), (3, 3)); n = ~k & (w > 0)
    f[n] = s[n] / w[n][..., None]; k |= n
Image.fromarray((np.clip(np.dstack([f, a]), 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA").save(os.path.join(out, "avatar-rest.webp"), quality=90, alpha_quality=96, method=6, exact=True)
# Shadow: the outline, dropped 60 px and blurred, with 140 px of room on each side. Stored small; it is all blur.
a = np.maximum(ha, L["torso_a"].astype(np.float64))
M = 140; H, W = a.shape
big = np.zeros((H + M, W + 2 * M), np.float32); big[M:, M:M + W] = a
big = np.roll(big, 60, axis=0); big[:60] = 0
big = np.vstack([big, np.repeat(big[-1:], 200, 0)])
b = cv2.GaussianBlur(big, (0, 0), 42)[: H + M] * 0.36
sm = cv2.resize(b, ((W + 2 * M) // 5, (H + M) // 5), interpolation=cv2.INTER_AREA)
Image.fromarray(np.dstack([np.zeros(sm.shape + (3,), np.uint8), (sm * 255 + 0.5).astype(np.uint8)]), "RGBA").save(os.path.join(out, "avatar-shadow.webp"), quality=60, alpha_quality=80, method=6)
for n in ("avatar-rest.webp", "avatar-shadow.webp"): print(n, Image.open(os.path.join(out, n)).size, os.path.getsize(os.path.join(out, n)) // 1024, "KB")
