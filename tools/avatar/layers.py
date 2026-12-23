# Splits the avatar render into layers that can move: head, resting torso, hanging sleeve, raised sleeve and hand.
# Every layer keeps the original pixels wherever they were visible; only what sat hidden behind something is painted in.
# Usage: layers.py src.webp outdir
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2
from PIL import Image
from common import poly_mask, smooth_path, membrane

src, out = sys.argv[1:3]
im = np.asarray(Image.open(src).convert("RGBA")).astype(np.float64) / 255
H, W = im.shape[:2]
rgb, A = im[..., :3], im[..., 3]
# Drop faint specks floating around him.
solid = cv2.dilate((A > 0.35).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) > 0
A = np.where(solid & (A > 0.015), A, 0.0); im = np.dstack([rgb, A])
luma = np.array([0.299, 0.587, 0.114])
lum = rgb @ luma
yy, xx = np.mgrid[0:H, 0:W].astype(np.float64)
sm = lambda e0, e1, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - e0) / (e1 - e0), 0, 1))
ell = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
dil = lambda m, n: cv2.dilate(m.astype(np.uint8), ell(n)) > 0
ero = lambda m, n: cv2.erode(m.astype(np.uint8), ell(n)) > 0

# ═══ Outlines, traced in source pixels ═══════════════════════
jaw_left = [(575, 485.6), (578.1, 493.1), (581.9, 501.3), (587.5, 510.6), (593.8, 519.4), (600, 526.9), (606.3, 535), (611.9, 542.5), (616.9, 548.8), (621.3, 554.4)]
beard = [(623.1, 561.9), (625.6, 568.8), (628.8, 575), (633.1, 580.6), (637.5, 585.6), (642.5, 591.9), (647.5, 598.8), (655, 605.6), (661.3, 611.3), (670, 616.9), (677.5, 621.3), (685, 625.2), (692.5, 628), (700, 630.5), (707.5, 632.6), (718.8, 633.6), (730, 631.9), (741.3, 629.4), (752.5, 626.3), (762.5, 621.9), (771.3, 617.5), (780, 611.3), (787.5, 605), (793.8, 599.4), (798.8, 593.8), (801.9, 587.5), (805, 581.9), (807.5, 577.5), (810, 573.8)]
jaw_right = [(815, 570), (822.5, 563.8), (828.8, 559.4), (833.8, 555.6), (838.8, 551.3)]
edge = smooth_path(jaw_left + beard + jaw_right, 600)
head = poly_mask((H, W), np.vstack([[(500, 0), (500, 440), (565, 470), (571, 480)], edge, [(850, 540), (905, 480), (1010, 480), (1010, 0)]]))

rim_left = [(574.4, 487.5), (573.8, 501.3), (571.9, 515), (570.3, 528.8), (570, 536.3)]
rim_front = [(575, 543.8), (581.9, 551.9), (590, 560), (597.5, 566.3), (606.3, 573.1), (615, 580), (623.8, 586.9), (632.5, 591.9), (641.3, 596.9), (647.5, 600.6), (660, 607.2), (675, 614.6), (690, 621.2), (705, 626.6), (720, 630.4), (737.5, 632.7), (747.5, 633.5), (758.8, 634), (770, 633.1), (782.5, 630.6), (792.5, 627.5), (800, 624.4), (807.5, 619.4)]
rim_right = [(808.8, 617.5), (813.8, 610), (816.9, 600), (818.8, 590), (822.5, 580), (825, 571.3), (828.1, 561.3)]
rim = np.vstack([smooth_path(rim_left, 60), smooth_path(rim_front, 300), smooth_path(rim_right, 80)])
neck = poly_mask((H, W), np.vstack([smooth_path([(640, 392), (618, 404), (601, 424), (589, 445), (580, 466), (575.5, 480)], 60), rim, smooth_path([(829, 548), (826, 527), (817, 500), (804, 470), (786, 440), (760, 410)], 60)]))
in_neck = neck > 0

# ═══ Head matte ══════════════════════════════════════════════
beard_path = smooth_path(beard, 300)
dmap = np.full((H, W), 1e9)
sub = (slice(540, 660), slice(600, 830))
gy, gx = np.mgrid[sub]
dmap[sub] = np.min(np.hypot(gx[..., None] - beard_path[None, None, :, 0], gy[..., None] - beard_path[None, None, :, 1]), axis=2)
rim_sorted = rim[np.argsort(rim[:, 0])]
rim_y = np.interp(np.arange(W), rim_sorted[:, 0], rim_sorted[:, 1])
front = (xx > 575) & (xx < 812) & (yy >= rim_y[None, :] - 0.5)
def near(paths, sl):
    p = np.vstack(paths); y, x = np.mgrid[sl]; o = np.full((H, W), 1e9)
    o[sl] = np.sqrt(np.min((x[..., None] - p[None, None, :, 0]) ** 2 + (y[..., None] - p[None, None, :, 1]) ** 2, axis=2))
    return o
djaw = near([smooth_path(jaw_left, 160), smooth_path(jaw_right, 80)], (slice(470, 590), slice(560, 860)))
drim = near([rim], (slice(470, 660), slice(550, 850)))
soft = cv2.GaussianBlur(head, (0, 0), 0.6)
inside = head > 0.5
rb = rgb[..., 0] - rgb[..., 2]

# Neck skin, grown smoothly from what shows and darkened under the chin.
near_head = dil(head > 0.02, 3)
beard_hair = (((dmap < 12) & (rb < 0.22)) | (djaw < 5)) & ~inside
clean = ero((neck > 0.98) & ~near_head & (lum > 0.2) & ~beard_hair, 2)
box = (slice(380, 660), slice(540, 860))
skin = rgb.copy()
skin[box] = membrane(rgb[box], clean[box], in_neck[box] | clean[box])
dist = cv2.distanceTransform((~(clean | (in_neck & ~near_head))).astype(np.uint8), cv2.DIST_L2, 5)
skin = skin * (1 - (0.34 + 0.24 * sm(590, 640, xx) * sm(840, 800, xx)) * (1 - np.exp(-np.maximum(dist - 2, 0) / 30)))[..., None]

skin_l = skin @ luma
a_hair = np.clip((skin_l - lum) / np.maximum(skin_l - 0.1, 0.05), 0, 1) * np.maximum(np.clip((12 - dmap) / 5, 0, 1), np.clip((6 - djaw) / 2.5, 0, 1)) * sm(2, 6, drim)
a_hair[a_hair < 0.08] = 0
head_a = np.where(((dmap < 12) | (djaw < 6)) & (neck > 0.5) & ~inside, np.maximum(soft, a_hair), soft)
head_a = np.where((dmap < 7) & (neck <= 0.5) & front, cv2.GaussianBlur(head, (0, 0), 2.2), head_a)
head_a = np.minimum(head_a, A)
head_a[head_a < 0.02] = 0

# ═══ What sits behind the head ═══════════════════════════════
hidden = head_a > 0
u8 = (np.clip(rgb, 0, 1) * 255).astype(np.uint8)
hole = (dil(hidden, 5) & front & (yy < rim_y[None, :] + 40)).astype(np.uint8) * 255
collar = cv2.inpaint(u8, hole, 6, cv2.INPAINT_TELEA).astype(np.float64) / 255
dark = np.array([10, 8, 8]) / 255
# The collar's outline rounds off smoothly to the neck where the jaw used to cover it.
outline = poly_mask((H, W), [(790, 545.4), (829, 545.4), (833, 546.9), (836.6, 549.3), (840, 552.6), (843.4, 556.4), (848, 562), (860, 580), (860, 640), (790, 640)], 16)
back = poly_mask((H, W), [(826, 572), (816, 556), (821, 549), (829, 544), (860, 544), (860, 572)], 16) * outline * sm(0.35, 0.65, head_a)
fill = np.where(front[..., None], collar, np.where((back > 0)[..., None], dark, rgb))
fill = fill * (1 - neck[..., None]) + skin * neck[..., None]
fill_a = np.where(front, 1.0, np.maximum(neck, back))
# The jaw's soft edge against the collar on the right: the collar carries on under it.
by_collar = hidden & dil((A > 0.97) & ~hidden & (yy > 545) & (xx > 800) & (neck < 0.5), 7) & (A > 0.97) & (neck < 0.5) & ~front & (outline > 0.5)
fill = np.where((by_collar & (back == 0))[..., None], dark, fill)
fill_a = np.where(by_collar, 1.0, fill_a)
body = np.where(hidden[..., None], fill, rgb)
body_a = np.where(hidden, np.maximum(fill_a, 0), A)
# Along soft edges the hidden layer and the head must add up to the original.
F = rgb.copy()
mix = hidden & (head_a < 0.98) & (body_a > 0.5)
F[mix] = (rgb[mix] - (1 - head_a[mix, None]) * body[mix]) / head_a[mix, None]
F = np.clip(F, 0, 1)
fix = mix & (head_a < 0.9)
body[fix] = np.clip((rgb[fix] - head_a[fix, None] * F[fix]) / (1 - head_a[fix, None]), 0, 1)

# ═══ Resting pose: the relaxed arm mirrored to the other side ═
AX, LIFT = 680.0, 53.0
pm = np.dstack([body * body_a[..., None], body_a])
ysrc = (yy + LIFT * (1 + 672 / 612)) / (1 + LIFT / 612)
M = np.clip(cv2.remap(pm.astype(np.float32), (2 * AX - xx).astype(np.float32), ysrc.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=0), 0, 1).astype(np.float64)
ky = [0, 620, 700, 800, 1000, 1284]
x0 = np.interp(yy, ky, [430, 430, 447, 455, 460, 440]); x1 = np.interp(yy, ky, [480, 480, 497, 545, 575, 590])
m = 1 - sm(x0, x1, xx)
# Even out the light between the two halves where they meet.
blur = lambda a: cv2.GaussianBlur(a.astype(np.float32), (0, 0), 22).astype(np.float64)
gain = (blur(pm[..., :3].mean(2)) + 1e-3) / (blur(M[..., :3].mean(2)) + 1e-3)
gain = np.clip(gain, 0.75, 1.35)
col = np.array([gain[y, int((x0[y, 0] + x1[y, 0]) / 2)] for y in range(H)]); col = cv2.GaussianBlur(col[:, None], (0, 0), 24)[:, 0]
reach = sm(250, 470, xx)
M[..., :3] *= (1 + (col[:, None] - 1) * reach)[..., None]
rest = M * m[..., None] + pm * (1 - m[..., None])
rest_a = rest[..., 3]
rest_rgb = np.where(rest_a[..., None] > 1e-3, rest[..., :3] / np.maximum(rest_a[..., None], 1e-3), 0)

# ═══ Torso and hanging sleeve ════════════════════════════════
# Torso: everything right of the side seam; its left edge under the raised arm is the original side of the sweater.
side = smooth_path([(338, 690), (322, 740), (330, 840), (345, 960), (356, 1080), (352, 1134), (357, 1152), (366, 1190), (378, 1236), (391.5, 1284.5), (393, 1300)], 300)
torso_mask = poly_mask((H, W), np.vstack([side, [(1240, 1300), (1240, 380), (338, 380)]]))
torso_a = rest_a * torso_mask
sleeve_mask = poly_mask((H, W), np.vstack([[(100, 1300), (100, 690), (330, 690), (400, 690)], smooth_path([(400, 690), (392, 760), (398, 900), (405, 1040), (420, 1140), (436, 1230), (446, 1300)], 200)]))
sleeve_a = rest_a * cv2.GaussianBlur(sleeve_mask, (0, 0), 9)

# ═══ Raised arm: sleeve, then hand with its cuff ═════════════
seam = smooth_path([(352, 700), (372, 730), (396, 757), (420, 800), (437, 850), (445, 905), (448, 960), (443, 1020), (430, 1075), (412, 1114), (398, 1130), (381, 1143), (362, 1153), (346, 1162), (334, 1178), (320, 1220), (320, 1300)], 400)
arm_mask = poly_mask((H, W), np.vstack([[(-20, 700), (240, 700), (330, 690)], seam, [(-20, 1300)]]))
arm_mask = cv2.GaussianBlur(arm_mask, (0, 0), 5)
cuff = np.vstack([smooth_path([(68, 787), (61, 820), (58.5, 851), (55.5, 880), (56, 905), (68, 928), (81, 941), (100, 951), (125, 958.5), (150, 962), (172, 961.5), (195, 955), (212, 945.5), (227, 933), (239, 918), (246, 902), (250, 885), (250.5, 860), (249, 830), (246.5, 800), (243, 772)], 300)])
hand_poly = np.vstack([cuff, [(258, 757), (281, 729), (315, 690), (345, 652), (380, 622), (380, 560), (300, 380), (0, 380), (0, 700), (50, 770)]])
hand_mask = poly_mask((H, W), hand_poly)
hand_a = A * hand_mask
# The sleeve goes on underneath the cuff, its outline carrying on from where the cuff hides it, so nothing opens up between them.
cuff_area = poly_mask((H, W), np.vstack([cuff, [(150, 800)]]))
under = np.where(cuff_area > 0, np.clip(yy - np.interp(xx, [46, 50, 54, 58, 64, 76, 100, 200, 232, 250], [861, 857.5, 853.5, 850, 846.5, 843, 842, 846, 800, 788]) + 0.5, 0, 1), 0)
sleeve_rgb = rgb.copy()
u8 = (np.clip(rgb, 0, 1) * 255).astype(np.uint8)
hole = (hand_mask > 0)
known = (arm_mask > 0.5) & ~dil(hole, 3) & (A > 0.99)
bx = (slice(700, 1010), slice(0, 330))
region = (dil(under > 0, 9) | hole)[bx] & (yy[bx] > 780)
sleeve_rgb[bx] = membrane(rgb[bx], known[bx], region | known[bx])
grain = lum - cv2.GaussianBlur(lum, (0, 0), 3)
gr = np.roll(grain, (-150, 0), (0, 1))  # knit texture from the forearm just below
sleeve_rgb = np.where(hole[..., None], np.clip(sleeve_rgb + gr[..., None], 0, 1), sleeve_rgb)
arm_a = np.where(hole, under, A * arm_mask)
np.savez_compressed(os.path.join(out, "layers.npz"), head=np.dstack([F, head_a]).astype(np.float32), rest=np.dstack([rest_rgb, rest_a]).astype(np.float32), torso_a=torso_a.astype(np.float32), sleeve_a=sleeve_a.astype(np.float32), arm_rgb=sleeve_rgb.astype(np.float32), arm_a=arm_a.astype(np.float32), hand_a=hand_a.astype(np.float32), src=im.astype(np.float32), body=np.dstack([body, body_a]).astype(np.float32))

# ═══ Checks ══════════════════════════════════════════════════
bg = np.array([0.55, 0.6, 0.68])
over = lambda base, c, a: base * (1 - a[..., None]) + c * a[..., None]
full = np.ones((H, W, 3)) * bg
resting = over(over(full, rest_rgb, rest_a), F, head_a)
ref = over(full, rgb, A)
err = np.abs(resting - ref).max(2); err[:, :560] = 0
print("resting pose vs original, right of the arm: pixels off by more than 4%:", int((err[:, 560:] > 0.04).sum()), "max", err.max().round(3))
raised = over(over(over(over(full, rest_rgb, torso_a), sleeve_rgb, arm_a), rgb, hand_a), F, head_a)
e2 = np.abs(raised - ref).max(2)
print("raised pose vs original: pixels off by more than 6%:", int((e2 > 0.06).sum()), "max", e2.max().round(3))
save = lambda n, a: Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)).save(os.path.join(out, n))
boost = lambda a: np.clip(a * 2.6, 0, 1) ** 0.85
small = lambda a, s: cv2.resize(a.astype(np.float32), None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
save("z_rest.png", small(resting, 0.8))
row = [small(boost(resting)[560:], 0.5), small(boost(raised)[560:], 0.5)]
row2 = [small(boost(over(full, sleeve_rgb, arm_a))[560:], 0.5), small(np.clip(np.repeat(e2[..., None] * 8, 3, 2), 0, 1)[560:], 0.5)]
save("z_parts.png", np.vstack([np.hstack(row), np.hstack(row2)]))
save("z_hand.png", small(over(np.ones((H, W, 3)) * [0.2, 0.75, 0.9], rgb, hand_a)[360:1000, 0:420], 1.2))
zoom = lambda a: small(a[470:660, 540:870], 2.4)
save('z_neck.png', np.vstack([np.hstack([zoom(resting), zoom(ref)]), np.hstack([zoom(over(full, rest_rgb, rest_a)), zoom(over(full, F, head_a))])]))
