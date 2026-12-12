"""Calibrate tau_lo / tau_hi on val (ONNX path, same decode as the app), evaluate on test, measure CPU latency.
Writes public/models/chaar-det-v1.json and ml/eval/{metrics.json, calibration.csv, confusion_matrix*.png}."""
import csv, json, os, platform, shutil, time
from datetime import datetime, timezone
from pathlib import Path
import numpy as np
import onnxruntime as ort
from PIL import Image
from ultralytics import YOLO
from chaar_onnx import run, iou

ML = Path(__file__).resolve().parent
ROOT = ML.parent
DATA = ML / "data" / "taco_chaar"
BEST = ML / "runs" / "chaar-det-v1" / "weights" / "best.pt"
ONNX = ROOT / "public" / "models" / "chaar-det-v1.onnx"
EVAL = ML / "eval"
PREC_TARGET, RECALL_LOSS = 0.95, 0.03
MIN_SUPPORT = 20  # tau_hi must accept at least this many val detections


def match(split, sess, classes):
    """Return (confs, is_tp) for all detections at conf>=0.001 and number of GT boxes. Greedy, class-aware, IoU>=0.5."""
    confs, tps, n_gt = [], [], 0
    for f in sorted((DATA / "images" / split).glob("*.jpg")):
        img = Image.open(f).convert("RGB")
        W, H = img.size
        gt = []
        for line in (DATA / "labels" / split / f"{f.stem}.txt").read_text().split("\n"):
            if line.strip():
                c, x, y, w, h = map(float, line.split())
                gt.append((classes[int(c)], [(x - w / 2) * W, (y - h / 2) * H, (x + w / 2) * W, (y + h / 2) * H]))
        n_gt += len(gt)
        used = [False] * len(gt)
        for d in run(sess, img, classes, conf=0.001, iou_thr=0.45):  # sorted by confidence desc
            x, y, w, h = d["bbox"]
            box = np.array([x * W, y * H, (x + w) * W, (y + h) * H])
            cand = [k for k, (c, _) in enumerate(gt) if c == d["label"] and not used[k]]
            tp = False
            if cand:
                ious = iou(box, np.array([gt[k][1] for k in cand]))
                if ious.max() >= 0.5:
                    used[cand[int(ious.argmax())]] = True
                    tp = True
            confs.append(d["confidence"]); tps.append(tp)
    return np.array(confs), np.array(tps), n_gt


if __name__ == "__main__":
    EVAL.mkdir(exist_ok=True)
    model = YOLO(str(BEST))
    classes = [model.names[k] for k in range(len(model.names))]
    sess = ort.InferenceSession(str(ONNX), providers=["CPUExecutionProvider"])

    # --- threshold sweep on val ---
    confs, tps, n_gt = match("val", sess, classes)
    total_tp = tps.sum()
    rows = []
    for t in np.round(np.arange(0.01, 0.96, 0.01), 2):
        acc = confs >= t
        n = int(acc.sum())
        prec = float(tps[acc].mean()) if n else float("nan")
        lost = float(tps[~acc].sum() / n_gt)  # recall lost by discarding everything below t
        rows.append({"tau": float(t), "accepted": n, "precision": prec, "recall": float(tps[acc].sum() / n_gt), "recall_lost": lost})
    with open(EVAL / "calibration.csv", "w", newline="") as f:
        w = csv.DictWriter(f, rows[0].keys()); w.writeheader(); w.writerows(rows)
    ok_lo = [r for r in rows if r["recall_lost"] <= RECALL_LOSS]
    # Fallback when no threshold keeps recall loss <= RECALL_LOSS (weak detector): 0.10 bounds how many crops go to
    # the verifier; the verifier's full-image sweep is what recovers items the detector scores lower.
    tau_lo = max(r["tau"] for r in ok_lo) if ok_lo else 0.10
    tau_lo_rule = f"recall loss <= {RECALL_LOSS}" if ok_lo else "fallback 0.10 (recall-loss target unreachable)"
    sup = [r for r in rows if r["accepted"] >= MIN_SUPPORT]
    hit = [r for r in sup if r["precision"] >= PREC_TARGET]
    hi_row = min(hit, key=lambda r: r["tau"]) if hit else max(sup, key=lambda r: (r["precision"], -r["tau"]))
    tau_hi = max(hi_row["tau"], tau_lo)
    print(f"val: {n_gt} GT, max recall {total_tp / n_gt:.3f}; tau_lo={tau_lo} tau_hi={tau_hi} "
          f"(precision {hi_row['precision']:.3f} on {hi_row['accepted']} dets, target met: {bool(hit)})")

    # --- test-split metrics (Ultralytics val on best.pt) ---
    m = model.val(data=str(DATA / "data.yaml"), split="test", imgsz=640, batch=16, conf=0.001, iou=0.6, workers=0,
                  plots=True, project=str(ML / "runs"), name="test-eval", exist_ok=True)
    ap50 = m.box.all_ap[:, 0]
    per_class = {classes[c]: round(float(ap50[i]), 4) for i, c in enumerate(m.box.ap_class_index)}
    per_class_95 = {classes[c]: round(float(m.box.all_ap[i].mean()), 4) for i, c in enumerate(m.box.ap_class_index)}
    for png in ("confusion_matrix.png", "confusion_matrix_normalized.png", "BoxPR_curve.png"):
        src = Path(m.save_dir) / png
        if src.exists():
            shutil.copy(src, EVAL / png)

    # --- CPU latency (onnxruntime, single image, end to end: letterbox + inference + decode) ---
    test_imgs = sorted((DATA / "images" / "test").glob("*.jpg"))[:100]
    for f in test_imgs[:5]:
        run(sess, Image.open(f).convert("RGB"), classes)  # warm-up
    lat = []
    for f in test_imgs:
        img = Image.open(f).convert("RGB")
        t0 = time.perf_counter(); run(sess, img, classes); lat.append((time.perf_counter() - t0) * 1000)
    latency = {"p50_ms": round(float(np.percentile(lat, 50)), 1), "p95_ms": round(float(np.percentile(lat, 95)), 1),
               "n": len(lat), "threads": sess.get_session_options().intra_op_num_threads,
               "machine": f"{platform.processor()} ({os.cpu_count()} logical cores), {platform.platform()}, onnxruntime {ort.__version__}"}

    metrics = {"split": "test", "mAP50": round(float(m.box.map50), 4), "mAP50_95": round(float(m.box.map), 4),
               "precision": round(float(m.box.mp), 4), "recall": round(float(m.box.mr), 4),
               "per_class_AP50": per_class, "per_class_AP50_95": per_class_95}
    (EVAL / "metrics.json").write_text(json.dumps({**metrics, "latency_cpu": latency,
        "calibration": {"val_gt": n_gt, "tau_lo": tau_lo, "tau_lo_rule": tau_lo_rule, "tau_hi": tau_hi, "tau_hi_row": hi_row,
                        "precision_target_met": bool(hit)}}, indent=1))
    card = {"id": "chaar-det-v1", "classes": classes, "imgsz": 640, "tau_lo": tau_lo, "tau_hi": tau_hi,
            "metrics": {k: metrics[k] for k in ("mAP50", "mAP50_95", "per_class_AP50")},
            "dataset": "TACO (CC BY 4.0) remapped", "trained_at": datetime.fromtimestamp(BEST.stat().st_mtime, timezone.utc).isoformat()}
    (ROOT / "public" / "models" / "chaar-det-v1.json").write_text(json.dumps(card, indent=1))
    print(json.dumps(metrics, indent=1), latency)
