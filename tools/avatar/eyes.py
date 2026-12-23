# Eye parts: lid curves, the white of the eye with the iris taken out, and a complete iris without reflections.
# Usage: eyes.py layers.npz outdir
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter
from common import membrane, poly_mask, smooth_path
layers, out = sys.argv[1:3]
rgb = np.load(layers)["src"][..., :3].astype(np.float64)
H, W = rgb.shape[:2]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float64)
sm = lambda e0, e1, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - e0) / (e1 - e0), 0, 1))
EYES = {
    "L": dict(up=[(653.5, 312), (657, 309), (662, 305.5), (667, 303), (672, 300.8), (677, 298.9), (683, 297.1), (689, 296.4), (697, 297.3), (702, 299.4), (707, 303), (712, 308), (717, 314), (721, 320), (723.8, 326), (725, 329.5)],
              lo=[(653.5, 312), (657, 315.5), (662, 319.5), (667, 322.2), (672, 324.7), (677, 326.5), (682, 327.8), (689, 328.8), (697, 329.4), (707, 329.9), (717, 330.3), (722, 330.6), (725, 329.5)],
              crease=[(661, 294), (671, 290), (681, 288.2), (689, 288), (699, 289.4), (707, 292.4), (715, 299), (721, 310)],
              iris=(689.2, 312.4, 19.0), glint=(685.1, 306.5, 4.2, 3.7), glint2=(696.3, 307.3, 4.5, 3.5)),
    "R": dict(up=[(797, 342), (799, 339), (803, 334.5), (808, 329.5), (813, 325.8), (818, 323.4), (825, 321.8), (833, 321.9), (839, 323.5), (845, 326.5), (851, 331), (857, 336), (862, 341), (865, 345.5), (867, 350), (867.8, 352.5)],
              lo=[(797, 342), (799, 344.5), (803, 346.2), (808, 347.8), (813, 349.2), (818, 351), (825, 353.5), (833, 355.2), (841, 356.3), (848, 357), (853, 357.2), (858, 356.8), (863, 355.5), (867.8, 352.5)],
              crease=[(799, 323.5), (805, 319.6), (815, 314.6), (825, 313), (835, 313.6), (845, 316.6), (855, 321), (865, 327)],
              iris=(830.2, 337.9, 18.5), glint=(823.1, 331.2, 4.4, 3.8), glint2=(837.0, 333.4, 4.5, 3.5)),
}
SPR = 24  # half-size of the iris sprite, source px; drawn at 2x
res = {}
panels = []
for n, e in EYES.items():
    up, lo = np.array(e["up"]), np.array(e["lo"])
    a, b = up[0], up[-1]; Ln = np.hypot(*(b - a)); u = (b - a) / Ln; v = np.array([-u[1], u[0]])
    loc = lambda p: np.c_[(p - a) @ u, (p - a) @ v]
    # Curves vanish at both corners: t = s (L - s) * cubic(s / L)
    def fit(pts):
        q = loc(pts); s = q[1:-1, 0]; t = q[1:-1, 1]; k = s / Ln
        B = np.stack([k * (1 - k) * k**i for i in range(5)], 1)
        c, *_ = np.linalg.lstsq(B, t, rcond=None)
        print(n, "fit error px", np.abs(B @ c - t).max().round(2))
        return c
    cu, cl = fit(up), fit(lo)
    curve = lambda c, s: (lambda k: k * (1 - k) * sum(c[i] * k**i for i in range(5)))(np.clip(s / Ln, 0, 1))
    qc = loc(np.array(e["crease"], float)); kc = qc[:, 0] / Ln
    cc = np.polyfit(kc, curve(cu, qc[:, 0]) - qc[:, 1], 3)[::-1]
    print(n, "fold above the lid", np.polyval(cc[::-1], [0, .1, .25, .5, .75, .9, 1]).round(1))
    S_ = (xx - a[0]) * u[0] + (yy - a[1]) * u[1]; T_ = (xx - a[0]) * v[0] + (yy - a[1]) * v[1]
    U, Lw = curve(cu, S_), curve(cl, S_)
    inside = (S_ > 0) & (S_ < Ln) & (T_ > U) & (T_ < Lw)
    cx, cy, r = e["iris"]
    d = np.hypot(xx - cx, yy - cy)
    x0, x1 = int(min(up[:, 0].min(), lo[:, 0].min())) - 10, int(max(up[:, 0].max(), lo[:, 0].max())) + 11
    y0, y1 = int(up[:, 1].min()) - 12, int(lo[:, 1].max()) + 12
    sl = (slice(y0, y1), slice(x0, x1))
    known = inside & (d > r + 2.2) & (T_ > U + 1.6) & (T_ < Lw - 1.3) & (S_ > 1.5) & (S_ < Ln - 1.0)
    white = membrane(rgb[sl], known[sl], np.ones_like(known[sl]))
    # Under the upper lid, the white keeps the shadow it has beside the iris.
    ty = (T_ - U)[sl]
    white = white * (0.72 + 0.28 * sm(0, 9, ty))[..., None] / np.where(known[sl], (0.72 + 0.28 * sm(0, 9, ty)), 1.0)[..., None]
    # Smooth away the rim of light that sat around the iris.
    soft = np.dstack([gaussian_filter(white[..., c], 3.2) for c in range(3)])
    wk = (1 - sm(r + 4, r + 9, d))[sl][..., None]
    white = white * (1 - wk) + soft * wk
    # Iris: the lower half is clear of the lid; the upper half mirrors it, blended with what does show.
    g = np.mgrid[-SPR:SPR:0.5, -SPR:SPR:0.5] + 0.25; dy, dx = g[0], g[1]
    samp = lambda ex, ey: np.dstack([map_coordinates(rgb[..., c], [cy + ey, cx + ex], order=3, mode="nearest") for c in range(3)])
    rad = np.hypot(dx, dy)
    low, mir = samp(dx, np.abs(dy)), samp(-dx, np.abs(dy))
    base = 0.6 * low + 0.4 * mir
    # Angular average fills whatever the lower lid cuts off.
    prof = np.zeros((40, 3)); th = np.radians(np.r_[np.arange(5, 60, 3), np.arange(120, 176, 3)])
    for i, rr in enumerate(np.linspace(0, 24, 40)):
        prof[i] = np.median(np.dstack([map_coordinates(rgb[..., c], [cy + rr * np.sin(th), cx + rr * np.cos(th)], order=1) for c in range(3)])[0], axis=0)
    avg = np.dstack([np.interp(rad, np.linspace(0, 24, 40), prof[:, c]) for c in range(3)])
    ly = cy + np.abs(dy); lx = cx + dx
    s2 = (lx - a[0]) * u[0] + (ly - a[1]) * u[1]; t2 = (lx - a[0]) * v[0] + (ly - a[1]) * v[1]
    ok = sm(0.8, 3.5, curve(cl, s2) - t2)[..., None]
    iris = base * ok + avg * (1 - ok)
    pr = 9.3
    iris = np.where((rad < pr + 1.5)[..., None], iris * sm(pr - 1.5, pr + 1.5, rad)[..., None] + np.array([12, 8, 8]) / 255 * (1 - sm(pr - 1.5, pr + 1.5, rad))[..., None], iris)
    alpha = 1 - sm(r - 0.9, r + 0.9, rad)
    ringc = avg[(rad > r - 2.2) & (rad < r - 1.2)].mean(0)
    iris = np.where((rad > r - 1.5)[..., None], ringc, iris)
    # How dark the iris gets towards the upper lid, measured on the original.
    iy, ix = np.mgrid[int(cy - r):int(cy + r) + 1, int(cx - r):int(cx + r) + 1]
    m = inside[iy, ix] & (np.hypot(ix - cx, iy - cy) < r - 2) & (np.hypot(ix - cx, iy - cy) > pr + 1.5) & (np.hypot((ix - e["glint"][0]) / 6.5, (iy - e["glint"][1]) / 6) > 1) & (np.hypot((ix - e["glint2"][0]) / 6.5, (iy - e["glint2"][1]) / 6) > 1)
    sp = map_coordinates(iris.mean(2), [(iy - cy + SPR) * 2, (ix - cx + SPR) * 2], order=1)
    ratio = rgb[iy, ix].mean(1 + 1) / np.maximum(sp, 0.02); dep = (T_ - U)[iy, ix]
    bins = [(lo_, np.median(ratio[m & (dep >= lo_) & (dep < lo_ + 3)]).round(2)) for lo_ in range(0, 30, 3) if (m & (dep >= lo_) & (dep < lo_ + 3)).sum() > 4]
    print(n, "iris shade by distance below the lid", bins)
    res[n] = dict(a=a.tolist(), u=u.tolist(), len=float(Ln), up=cu.tolist(), lo=cl.tolist(), fold=cc.tolist(), iris=list(e["iris"]), glint=list(e["glint"]), glint2=list(e["glint2"]), white=[x0, y0, x1 - x0, y1 - y0])
    np.savez_compressed(os.path.join(out, f"eye_{n}.npz"), white=white, iris=np.dstack([iris, alpha]))
    # Rest check: rebuild the eye and compare.
    def build(gx, gy, close=0.0):
        k = 8; Yb, Xb = np.mgrid[y0 - 14 : y1 + 6 : 1 / k, x0 - 2 : x1 + 2 : 1 / k]
        s = (Xb - a[0]) * u[0] + (Yb - a[1]) * u[1]; t = (Xb - a[0]) * v[0] + (Yb - a[1]) * v[1]
        Uo, Lo = curve(cu, s), curve(cl, s)
        k_ = np.clip(s / Ln, 0, 1)
        delta = close * (Lo + 0.4 - Uo) + (1 - close) * 0.55 * gy * 4 * k_ * (1 - k_)
        Uc = Uo + delta
        # The lash line moves with the lid, the crease mostly stays, and the lid between them unrolls.
        E0, EC, E1 = 6.0, 11.0, 24.0
        e_ = Uc - t
        nC, n1 = EC + 0.86 * delta, E1 + delta
        es = np.where(e_ < E0, e_, np.where(e_ < nC, E0 + (e_ - E0) * (EC - E0) / np.maximum(nC - E0, 0.5), np.where(e_ < n1, EC + (e_ - nC) * (E1 - EC) / np.maximum(n1 - nC, 0.5), e_ - delta)))
        es = es + np.clip(delta * 0.25, 0, 0.9) * (1 - sm(0, 6, es))
        ts = np.where(e_ > 0, Uo - es, t)
        px, py = a[0] + s * u[0] + ts * v[0], a[1] + s * u[1] + ts * v[1]
        smp = lambda im, yq, xq: np.dstack([map_coordinates(im[..., c], [yq, xq], order=1, mode="nearest") for c in range(im.shape[2])])
        skin = smp(rgb, py, px)
        eb = smp(white, Yb - y0, Xb - x0)
        ex, ey = Xb - cx - gx, Yb - cy - gy
        ir = smp(np.dstack([iris, alpha]), (ey + SPR) * 2 - 0.5, (ex + SPR) * 2 - 0.5); ir[..., 3] *= (np.abs(ex) < SPR - 1) & (np.abs(ey) < SPR - 1)
        sh = 0.1 + 0.9 * sm(2.5, 11, t - Uc)
        eb = eb * (1 - np.clip(delta / 6, 0, 1) * 0.3 * (1 - sm(0, 9, t - Uc)))[..., None]
        eb = eb * (1 - ir[..., 3:]) + ir[..., :3] * sh[..., None] * ir[..., 3:]
        for gl, amp, gc, g0 in ((e["glint"], 1.0, [1, 1, 1.0], 0.75), (e["glint2"], 0.3, [0.46, 0.46, 0.56], 0.1)):
            q = np.hypot((Xb - gl[0] - 0.45 * gx) / gl[2], (Yb - gl[1] - 0.45 * gy) / gl[3]); w_ = (1 - sm(g0, 1.15, q))[..., None] * amp
            eb = eb * (1 - w_) + np.array(gc) * w_
        eye = (sm(-0.6, 0.6, t - Uc) * sm(-0.6, 0.6, Lo - t) * (s > 0) * (s < Ln))[..., None]
        return skin * (1 - eye) + eb * eye
    orig = np.dstack([map_coordinates(rgb[..., c], np.mgrid[y0 - 14 : y1 + 6 : 1 / 8, x0 - 2 : x1 + 2 : 1 / 8], order=1) for c in range(3)])
    row = [orig, build(0, 0), build(12, -6), build(-11, 6), build(0, 0, 0.5), build(0, 0, 1.0)]
    hh = min(p.shape[0] for p in row); ww = min(p.shape[1] for p in row)
    panels.append(np.vstack([np.hstack([p[:hh, :ww] for p in row[:3]]), np.hstack([p[:hh, :ww] for p in row[3:]])]))
json.dump(res, open(os.path.join(out, "eyes.json"), "w"), indent=1)
ww = min(p.shape[1] for p in panels)
sheet = np.vstack([p[:, :ww] for p in panels])
im = Image.fromarray((np.clip(sheet, 0, 1) * 255).astype(np.uint8)); im = im.resize((im.width * 5 // 8, im.height * 5 // 8), Image.LANCZOS); im.save(os.path.join(out, "z_eyes2.png")); print(im.size)
