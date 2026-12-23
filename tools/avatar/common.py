import numpy as np
import cv2
from scipy import sparse
from scipy.sparse.linalg import spsolve


def poly_mask(shape, pts, ss=8):
    """Anti-aliased polygon mask (0..1)."""
    h, w = shape
    p = np.round(np.asarray(pts, float) * ss * 16).astype(np.int64)
    x0 = max(0, int(np.floor(p[:, 0].min() / (ss * 16))) - 2); x1 = min(w, int(np.ceil(p[:, 0].max() / (ss * 16))) + 3)
    y0 = max(0, int(np.floor(p[:, 1].min() / (ss * 16))) - 2); y1 = min(h, int(np.ceil(p[:, 1].max() / (ss * 16))) + 3)
    big = np.zeros(((y1 - y0) * ss, (x1 - x0) * ss), np.uint8)
    q = p - np.array([x0, y0]) * ss * 16 + ss * 8  # pixel centres at +0.5
    cv2.fillPoly(big, [q.astype(np.int32)], 255, lineType=cv2.LINE_8, shift=4)
    small = cv2.resize(big, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    out = np.zeros(shape, np.float32)
    out[y0:y1, x0:x1] = small
    return out


def smooth_path(pts, n=400, closed=False):
    """Catmull-Rom through the points, resampled evenly."""
    P = np.asarray(pts, float)
    if closed:
        P = np.vstack([P[-1], P, P[0], P[1]])
    else:
        P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1 : i + 3]
        t = np.linspace(0, 1, 24, endpoint=False)[:, None]
        out.append(0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t**2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t**3))
    out.append(P[-2][None])
    c = np.vstack(out)
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]
    u = np.linspace(0, d[-1], n)
    return np.c_[np.interp(u, d, c[:, 0]), np.interp(u, d, c[:, 1])]


def membrane(values, known, region):
    """Fills `region` with the smoothest surface that meets the `known` pixels next to it (Laplace)."""
    values = np.asarray(values, float)
    vec = values if values.ndim == 3 else values[..., None]
    h, w = region.shape
    unk = region & ~known
    ys, xs = np.where(unk)
    idx = -np.ones((h, w), int)
    idx[ys, xs] = np.arange(len(ys))
    rows, cols, data = [], [], []
    b = np.zeros((len(ys), vec.shape[2]))
    diag = np.zeros(len(ys))
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        ny, nx = ys + dy, xs + dx
        ok = (ny >= 0) & (ny < h) & (nx >= 0) & (nx < w)
        i = np.where(ok)[0]
        yy, xx = ny[i], nx[i]
        u = unk[yy, xx]
        k = known[yy, xx]
        rows.append(i[u]); cols.append(idx[yy[u], xx[u]]); data.append(-np.ones(u.sum()))
        b[i[k]] += vec[yy[k], xx[k]]
        diag[i[u | k]] += 1
    A = sparse.csr_matrix((np.concatenate(data), (np.concatenate(rows), np.concatenate(cols))), shape=(len(ys),) * 2)
    A = A + sparse.diags(np.maximum(diag, 1e-6))
    out = vec.copy()
    for c in range(vec.shape[2]):
        out[ys, xs, c] = spsolve(A.tocsc(), b[:, c])
    return out if values.ndim == 3 else out[..., 0]

