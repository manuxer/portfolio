# A height map (towards the viewer, in source pixels) for each layer: measured on the face, rounded elsewhere.
# Usage: depth.py landmarks.json layers.npz outdir
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2
from PIL import Image
from scipy.interpolate import LinearNDInterpolator
from scipy.spatial import Delaunay
from scipy import sparse
from scipy.sparse.linalg import spsolve
from common import poly_mask, smooth_path
lm, layers, out = sys.argv[1:4]
P = np.array(json.load(open(lm))["points"])
L = np.load(layers)
H, W = L["head"].shape[:2]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float64)
sm = lambda e0, e1, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - e0) / (e1 - e0), 0, 1))
S = 4  # solve on a quarter-size grid
h, w = (H + S - 1) // S, (W + S - 1) // S
down = lambda a: cv2.resize(a.astype(np.float32), (w, h), interpolation=cv2.INTER_AREA).astype(np.float64)
gy, gx = np.mgrid[0:h, 0:w]; X = gx * S + (S - 1) / 2; Y = gy * S + (S - 1) / 2


def poisson(region, known, values, source):
    """Smooth surface over region with fixed known values and constant curvature -source (per source px^2)."""
    unk = region & ~known
    ys, xs = np.where(unk); idx = -np.ones(region.shape, int); idx[ys, xs] = np.arange(len(ys))
    r, c, d = [], [], []; b = np.full(len(ys), 0.0); diag = np.zeros(len(ys))
    src = source if np.isscalar(source) else source[ys, xs]
    b += src * S * S
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        ny, nx = ys + dy, xs + dx
        ok = (ny >= 0) & (ny < region.shape[0]) & (nx >= 0) & (nx < region.shape[1])
        i = np.where(ok)[0]; yy_, xx_ = ny[i], nx[i]
        u, k = unk[yy_, xx_], known[yy_, xx_]
        r.append(i[u]); c.append(idx[yy_[u], xx_[u]]); d.append(-np.ones(u.sum()))
        b[i[k]] += values[yy_[k], xx_[k]]; diag[i[u | k]] += 1
    M = sparse.csr_matrix((np.concatenate(d), (np.concatenate(r), np.concatenate(c))), shape=(len(ys),) * 2) + sparse.diags(np.maximum(diag, 1e-6))
    o = np.where(known, values, 0.0).astype(float); o[ys, xs] = spsolve(M.tocsc(), b)
    return o

# ── Head ──────────────────────────────────────────────────────
Zf = -P[:, 2]
tri = Delaunay(P[:468, :2]); face = LinearNDInterpolator(tri, Zf[:468])(X, Y)
OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109]
oval = down(poly_mask((H, W), smooth_path(P[OVAL, :2], 400, closed=True)))
print("face depth: nose", Zf.max().round(1), "outline", Zf[OVAL].min().round(1), Zf[OVAL].max().round(1))
print("  by outline point", [(int(P[i, 0]), int(P[i, 1]), int(Zf[i])) for i in OVAL[::3]])
ha = down(L["head"][..., 3]) > 0.35
hair = L["head"][..., :3]; hl = down(hair @ np.array([0.299, 0.587, 0.114])); hs = down(hair.max(2) - hair.min(2))
BACK = -130.0
rimmask = ha & ~(cv2.erode(ha.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0)
# Keep the measured face well inside its outline; ease from there to the head's edge.
inner = (oval > 0.98) & np.isfinite(face)
inner = cv2.erode(inner.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))) > 0
known = rimmask | (inner & ha)
# Outline depth: the crown sits a little forward of the ears, the jaw comes further forward towards the chin.
edge_z = np.interp(Y, [20, 120, 300, 400, 480, 560, 632], [-52, -78, -118, -108, -84, -40, 18])
chin = np.exp(-(((X - 725) / 95) ** 2)) * sm(540, 625, Y)
edge_z = edge_z * (1 - chin) + 22 * chin
# Near the outline the measured face is eased up to the edge depth, so nothing stretches when he turns.
dist_in = cv2.distanceTransform(ha.astype(np.uint8), cv2.DIST_L2, 5) * S
face = np.where(np.isfinite(face), np.maximum(face, edge_z - 6), face)
vals = np.where(inner, np.nan_to_num(face), edge_z)
q = np.where(known, np.maximum(vals - (BACK - 60), 0) ** 2, 0)
zz = poisson(ha, known, q, 2.4)
Zhead = np.sqrt(np.maximum(zz, 0)) + (BACK - 60)
# Hair stands proud of the forehead.
hairy = (hl < 0.36) & ha & (Y < 330) & (oval < 0.98)
Zhead += 12 * cv2.GaussianBlur((hairy & (Y < 260) & (X > 585) & (X < 945) & (dist_in > 14)).astype(np.float32), (0, 0), 5)
# Limit how steeply the outline falls away: a gentle slope turns cleanly, a cliff smears.
kappa = np.interp(dist_in, [0, 50, 95], [0.95, 1.1, 3.2])
Zg = np.where(ha, Zhead, -1e4)
for _ in range(70):
    best = Zg.copy()
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)):
        best = np.maximum(best, np.roll(Zg, (dy, dx), (0, 1)) - kappa * S * np.hypot(dx, dy))
    best = np.where(ha, best, -1e4)
    if np.abs(best - Zg).max() < 0.05: break
    Zg = best
print("outline raised by up to", np.max((Zg - Zhead)[ha]).round(1))
Zhead = np.where(ha, Zg, np.nan)
# Carry the outline depth outwards, so the soft edge pixels move with it.
k = ha.copy(); z = np.where(ha, Zg, 0).astype(np.float32)
for _ in range(12):
    kw = cv2.blur(k.astype(np.float32), (3, 3)); kv = cv2.blur(z * k, (3, 3)); new = ~k & (kw > 0)
    z[new] = kv[new] / kw[new]; k |= new
Zhead = cv2.GaussianBlur(z, (0, 0), 1.1)

# ── Torso, neck and the relaxed arms ─────────────────────────
ra = down(L["rest"][..., 3]) > 0.4
def dome(region, k, lo):
    pr = np.pad(region, ((0, 60), (0, 0)), mode="edge")
    er = cv2.erode(pr.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    kn = pr & ~er; kn[-1] = False
    return np.sqrt(np.maximum(poisson(pr, kn, np.zeros(pr.shape), k), 0))[: region.shape[0]] + lo
Zt = dome(ra, 0.9, -190.0)
collar = down(poly_mask((H, W), [(560, 520), (500, 600), (497, 628), (560, 700), (660, 752), (770, 772), (850, 735), (872, 690), (840, 660), (858, 610), (850, 560), (780, 520)]))
Zt = Zt + 26 * cv2.GaussianBlur(collar.astype(np.float32), (0, 0), 2.5)
neck = down(poly_mask((H, W), [(576, 420), (572, 540), (640, 596), (755, 634), (806, 620), (828, 560), (815, 420)]))
nz = -40 - 0.0035 * (X - 700) ** 2
Zt = Zt * (1 - neck) + np.minimum(nz, 0) * neck
Zt = cv2.GaussianBlur(Zt.astype(np.float32), (0, 0), 1.6)

# ── Raised arm and hand ──────────────────────────────────────
aa = down(np.maximum(L["arm_a"], L["hand_a"])) > 0.4
low = aa & (Y > 780)
Za = np.where(low, dome(low, 2.2, -60.0), -60)
hand = down(L["hand_a"]) > 0.45
Zh = dome(hand, 2.6, 0.0)
Zh = np.where(hand, 10 + 0.55 * Zh, 0)
Za = cv2.GaussianBlur(Za.astype(np.float32), (0, 0), 1.5)
Zh = cv2.GaussianBlur(Zh.astype(np.float32), (0, 0), 0.8)

np.savez_compressed(os.path.join(out, "depth.npz"), head=Zhead, torso=Zt, arm=Za, hand=Zh, step=S)
def shade(Z, mask):
    gy_, gx_ = np.gradient(Z.astype(np.float64) / S)
    n = np.dstack([-gx_, -gy_, np.ones_like(gx_)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    l = np.array([-0.45, -0.55, 0.7]); l /= np.linalg.norm(l)
    v = 0.18 + 0.75 * np.clip((n * l).sum(2), 0, 1)
    return np.where(mask, v, 0.45)
save = lambda n, a: Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).resize((a.shape[1] * 2, a.shape[0] * 2), Image.BICUBIC).save(os.path.join(out, n))
comp = np.where(ra, shade(Zt, ra), 0.45); comp = np.where(aa, shade(Za, aa), comp); comp = np.where(hand, shade(Zh, hand), comp); comp = np.where(ha, shade(Zhead, ha), comp)
save("z_clay.png", comp)
nm = lambda Z, m: np.where(m, (Z - Z[m].min()) / (Z[m].max() - Z[m].min()), 0)
save("z_depth.png", np.hstack([nm(Zhead, ha)[:170, 110:260], nm(Zt, ra)[90:260, 20:320]]))
print("head z", Zhead[ha].min().round(), Zhead[ha].max().round(), "torso z", Zt[ra].min().round(), Zt[ra].max().round(), "hand", Zh[hand].max().round())
