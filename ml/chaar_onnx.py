"""Reference ONNX inference for chaar-det (the TypeScript app re-implements exactly this; see README.md)."""
import numpy as np
from PIL import Image

IMGSZ = 640


def letterbox(img: Image.Image, size=IMGSZ):
    """RGB PIL image -> (float32 NCHW tensor [1,3,size,size] in 0..1, scale r, pad_x, pad_y)."""
    w, h = img.size
    r = min(size / w, size / h)
    nw, nh = round(w * r), round(h * r)
    px, py = (size - nw) // 2, (size - nh) // 2
    canvas = Image.new("RGB", (size, size), (114, 114, 114))
    canvas.paste(img.convert("RGB").resize((nw, nh), Image.BILINEAR), (px, py))
    x = np.asarray(canvas, dtype=np.float32).transpose(2, 0, 1)[None] / 255.0
    return np.ascontiguousarray(x), r, px, py


def iou(a, b):
    """a: [4] xyxy, b: [N,4] xyxy."""
    x1, y1 = np.maximum(a[0], b[:, 0]), np.maximum(a[1], b[:, 1])
    x2, y2 = np.minimum(a[2], b[:, 2]), np.minimum(a[3], b[:, 3])
    inter = np.clip(x2 - x1, 0, None) * np.clip(y2 - y1, 0, None)
    return inter / ((a[2] - a[0]) * (a[3] - a[1]) + (b[:, 2] - b[:, 0]) * (b[:, 3] - b[:, 1]) - inter + 1e-9)


def decode(out, r, px, py, W, H, classes, conf=0.25, iou_thr=0.45, max_det=300):
    """out: [1, 4+nc, N] classic (what we ship) or [1, K, 6] end-to-end YOLO26 output; rows = [x1, y1, x2, y2, score, class_id] in 640 letterbox px.
    Returns list of dicts, bbox normalised [x,y,w,h] top-left in the original image."""
    p = out[0]
    if p.shape[0] == 4 + len(classes) and p.shape[1] != 6:
        # classic layout [4+nc, N]: cx, cy, w, h, per-class scores -> rows [x1, y1, x2, y2, score, cls]
        q = p.T
        cx, cy, w, h = q[:, 0], q[:, 1], q[:, 2], q[:, 3]
        s = q[:, 4:]
        p = np.stack([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, s.max(1), s.argmax(1)], 1)
    keep = p[:, 4] >= conf
    p = p[keep]
    boxes, sc, cls = p[:, :4], p[:, 4], p[:, 5].astype(int)
    order = np.argsort(-sc)
    kept = []
    for c in np.unique(cls):  # per-class greedy NMS
        idx = order[cls[order] == c]
        while len(idx):
            i = idx[0]
            kept.append(i)
            idx = idx[1:][iou(boxes[i], boxes[idx[1:]]) <= iou_thr]
    kept = sorted(kept, key=lambda i: -sc[i])[:max_det]
    dets = []
    for i in kept:
        x1, y1, x2, y2 = boxes[i]
        x1, x2 = np.clip([(x1 - px) / r, (x2 - px) / r], 0, W)
        y1, y2 = np.clip([(y1 - py) / r, (y2 - py) / r], 0, H)
        dets.append({"label": classes[int(cls[i])], "confidence": round(float(sc[i]), 5),
                     "bbox": [round(float(x1 / W), 5), round(float(y1 / H), 5),
                              round(float((x2 - x1) / W), 5), round(float((y2 - y1) / H), 5)]})
    return dets


def run(sess, img: Image.Image, classes, **kw):
    W, H = img.size
    x, r, px, py = letterbox(img)
    out = sess.run(None, {sess.get_inputs()[0].name: x})[0]
    return decode(out, r, px, py, W, H, classes, **kw)
