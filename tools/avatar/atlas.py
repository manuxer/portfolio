# Packs the layers into one texture and writes the mesh data the page needs.
# Usage: atlas.py workdir asset_dir data.ts
import sys, os, json, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2
from PIL import Image
work, assets, ts = sys.argv[1:4]
L = np.load(os.path.join(work, "layers.npz")); D = np.load(os.path.join(work, "depth.npz")); E = json.load(open(os.path.join(work, "eyes.json")))
H, W = L["head"].shape[:2]; STEP = int(D["step"])
parts = {
    "torso": (L["rest"][..., :3], L["torso_a"], D["torso"]),
    "sleeve": (L["rest"][..., :3], L["sleeve_a"], D["torso"]),
    "arm": (L["arm_rgb"], L["arm_a"], D["arm"]),
    "hand": (L["src"][..., :3], L["hand_a"], D["hand"]),
    "head": (L["head"][..., :3], L["head"][..., 3], D["head"]),
}
PAD = 10
box = {}
for n, (c, a, z) in parts.items():
    ys, xs = np.where(a > 0.004)
    x0, y0, x1, y1 = max(xs.min() - 1, 0), max(ys.min() - 1, 0), min(xs.max() + 2, W), min(ys.max() + 2, H)
    box[n] = [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]
print(box)
AW, AH = 0, 0
pos = {}
x = PAD
pos["torso"] = (x, PAD); x += box["torso"][2] + 2 * PAD
pos["head"] = (x, PAD); y2 = PAD + box["head"][3] + 2 * PAD
pos["arm"] = (x, y2); x3 = x + max(box["head"][2], box["arm"][2]) + 2 * PAD
pos["hand"] = (x3, PAD); pos["sleeve"] = (x3, PAD + box["hand"][3] + 2 * PAD)
right = max(x3 + box["hand"][2], x3 + box["sleeve"][2]) + PAD
eyes = {n: np.load(os.path.join(work, f"eye_{n}.npz")) for n in "LR"}
ey = max(PAD + box["torso"][3], 0) + 2 * PAD
ex = PAD
eye_rect = {}
for n in "LR":
    for k in ("white", "iris"):
        h, w = eyes[n][k].shape[:2]
        eye_rect[n + k] = (ex, ey, w, h); ex += w + 2 * PAD
AH = max(ey + 110, pos["arm"][1] + box["arm"][3], pos["sleeve"][1] + box["sleeve"][3]) + PAD
AW = right
AW, AH = int(np.ceil(AW / 8) * 8), int(np.ceil(AH / 8) * 8)
rgb = np.zeros((AH, AW, 3)); al = np.zeros((AH, AW)); filled = np.zeros((AH, AW), bool)
def put(px, py, c, a):
    h, w = a.shape; rgb[py:py + h, px:px + w] = np.where((a > 0.02)[..., None], c, 0); al[py:py + h, px:px + w] = a; filled[py:py + h, px:px + w] = a > 0.02
for n, (c, a, z) in parts.items():
    x0, y0, w, h = box[n]; put(*pos[n], c[y0:y0 + h, x0:x0 + w], a[y0:y0 + h, x0:x0 + w])
for n in "LR":
    r = eye_rect[n + "white"]; put(r[0], r[1], eyes[n]["white"], np.ones(eyes[n]["white"].shape[:2]))
    r = eye_rect[n + "iris"]; put(r[0], r[1], eyes[n]["iris"][..., :3], eyes[n]["iris"][..., 3])
# Carry edge colours outwards so nothing dark or light bleeds in when the texture is scaled.
c = rgb.copy(); k = filled.copy()
for _ in range(14):
    w = cv2.blur(k.astype(np.float32), (3, 3)); s = cv2.blur((c * k[..., None]).astype(np.float32), (3, 3))
    new = (~k) & (w > 0); c[new] = (s[new] / w[new][..., None]); k |= new
img = Image.fromarray((np.clip(np.dstack([c, al]), 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")
os.makedirs(assets, exist_ok=True)
img.save(os.path.join(assets, "avatar-parts.webp"), quality=90, alpha_quality=96, method=6, exact=True)
print("atlas", AW, AH, os.path.getsize(os.path.join(assets, "avatar-parts.webp")) // 1024, "KB")
# Mesh: a grid per layer holding depth, one byte each, and which cells carry any image.
cells = {"torso": 30, "sleeve": 30, "arm": 18, "hand": 14, "head": 8}
meta = {}; blob = bytearray(); mask_blob = bytearray()
zmin, zmax = -200.0, 130.0
for n, (col, a, z) in parts.items():
    x0, y0, w, h = box[n]; nx, ny = int(np.ceil(w / cells[n])), int(np.ceil(h / cells[n]))
    gx = np.linspace(x0, x0 + w, nx + 1); gy = np.linspace(y0, y0 + h, ny + 1)
    zz = cv2.remap(z.astype(np.float32), ((np.tile(gx, (ny + 1, 1)) - STEP / 2 + 0.0) / STEP).astype(np.float32), ((np.tile(gy[:, None], (1, nx + 1)) - STEP / 2) / STEP).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    q = np.clip((zz - zmin) / (zmax - zmin) * 255, 0, 255).round().astype(np.uint8)
    keep = np.zeros((ny, nx), bool)
    for j in range(ny):
        for i in range(nx):
            keep[j, i] = a[max(int(gy[j]) - 1, 0):int(np.ceil(gy[j + 1])) + 1, max(int(gx[i]) - 1, 0):int(np.ceil(gx[i + 1])) + 1].max() > 0.004
    meta[n] = dict(box=box[n], at=list(map(int, pos[n])), grid=[nx, ny], z=len(blob), cells=len(mask_blob))
    blob += q.tobytes(); mask_blob += np.packbits(keep.ravel()).tobytes()
print("mesh bytes", len(blob), len(mask_blob), {n: m["grid"] for n, m in meta.items()})
r4 = lambda v: [round(float(x), 4) for x in v]
eyes_out = [dict(origin=r4(E[n]["a"]), axis=r4(E[n]["u"]), length=round(E[n]["len"], 3), upper=r4(E[n]["up"]), lower=r4(E[n]["lo"]), fold=r4(E[n]["fold"]), iris=r4(E[n]["iris"]), glint=r4(E[n]["glint"]), glint2=r4(E[n]["glint2"]), white=E[n]["white"][:2] + list(eye_rect[n + "white"]), sprite=list(eye_rect[n + "iris"])) for n in "LR"]
f = lambda o: json.dumps(o, separators=(", ", ": "))
import re
js = lambda o: re.sub(r'"(\w+)":', r"\1:", f(o))
open(ts, "w").write(f'''// Generated from the avatar render: where each layer sits in avatar-parts.webp, its 3D shape and its eyes.
// All positions are pixels of the original render ({W} × {H}).
export const SOURCE = {{ width: {W}, height: {H} }} as const;
export const ATLAS = {{ width: {AW}, height: {AH} }} as const;
export const DEPTH = {{ min: {zmin:g}, max: {zmax:g} }} as const;

/** box: x, y, w, h in the render. at: x, y in the atlas. grid: columns, rows. z and cells: offsets into the data below. */
export const LAYERS = {{
''' + "".join(f"  {n}: {js(m)},\n" for n, m in meta.items()) + f'''}} as const;

/** The image's left eye first. Lid curves are polynomials along the line between the corners. */
export const EYES = [
''' + "".join(f"  {js(e)},\n" for e in eyes_out) + f'''] as const;

/** One byte of depth per grid point. */
export const DEPTH_DATA =
  "{base64.b64encode(bytes(blob)).decode()}";

/** One bit per grid cell: does it hold any of the picture? */
export const CELL_DATA =
  "{base64.b64encode(bytes(mask_blob)).decode()}";
''')
print("data.ts", os.path.getsize(ts) // 1024, "KB")
bg = Image.new("RGBA", img.size, (120, 130, 150, 255)); bg.alpha_composite(img); bg.convert("RGB").resize((AW * 5 // 8, AH * 5 // 8), Image.LANCZOS).save(os.path.join(work, "z_atlas.png"))
