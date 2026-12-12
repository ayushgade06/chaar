"""Export best.pt -> public/models/chaar-det-v1.onnx and write golden outputs for 20 test images."""
import json, shutil
from pathlib import Path
import onnxruntime as ort
from PIL import Image, ImageOps
from ultralytics import YOLO
from chaar_onnx import run

ML = Path(__file__).resolve().parent
ROOT = ML.parent
BEST = ML / "runs" / "chaar-det-v1" / "weights" / "best.pt"
ONNX = ROOT / "public" / "models" / "chaar-det-v1.onnx"
GOLD = ML / "golden"


def save_small(src, dst, long_edge=1280):
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        im.thumbnail((long_edge, long_edge), Image.LANCZOS)
        im.save(dst, "JPEG", quality=85)


if __name__ == "__main__":
    out = YOLO(str(BEST)).export(format="onnx", imgsz=640, dynamic=False, simplify=True)
    ONNX.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy(out, ONNX)
    mb = ONNX.stat().st_size / 1e6
    assert mb <= 15, f"ONNX too big: {mb:.1f} MB"

    sess = ort.InferenceSession(str(ONNX), providers=["CPUExecutionProvider"])
    i, o = sess.get_inputs()[0], sess.get_outputs()[0]
    classes = [YOLO(str(BEST)).names[k] for k in range(len(YOLO(str(BEST)).names))]
    print(f"ONNX {mb:.2f} MB  input {i.name} {i.shape}  output {o.name} {o.shape}  classes {classes}")

    # 20 test images: first 20 of the sorted test list that have >=1 label (deterministic)
    manifest = json.loads((ML / "data_manifest.json").read_text())
    lab = ML / "data" / "taco_chaar" / "labels" / "test"
    picks = [f for f in manifest["splits"]["test"] if (lab / f.replace(".jpg", ".txt")).read_text().strip()][:20]
    if GOLD.exists():
        shutil.rmtree(GOLD)
    (GOLD / "images").mkdir(parents=True)
    for f in picks:
        # golden runs on the *shipped* (re-encoded) image so the Node parity test sees identical pixels
        dst = GOLD / "images" / f
        save_small(ML / "data" / "taco_chaar" / "images" / "test" / f, dst)
        img = Image.open(dst).convert("RGB")
        dets = run(sess, img, classes, conf=0.25, iou_thr=0.45)
        (GOLD / f.replace(".jpg", ".json")).write_text(json.dumps(
            {"image": f, "width": img.width, "height": img.height, "detections": dets}, indent=1))
    print(f"golden written for {len(picks)} images -> {GOLD}")
