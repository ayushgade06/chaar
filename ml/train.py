"""Train the Chaar nano detector on TACO-remapped data. Best checkpoint (val fitness = 0.1*mAP50 + 0.9*mAP50-95)
ends up at ml/runs/chaar-det-v1/weights/best.pt."""
from pathlib import Path
from ultralytics import YOLO

ML = Path(__file__).resolve().parent

if __name__ == "__main__":
    last = ML / "runs" / "chaar-det-v1" / "weights" / "last.pt"
    if last.exists():  # resume after a crash (this laptop ran out of Windows commit memory mid-run)
        YOLO(str(last)).train(resume=True)
        raise SystemExit
    model = YOLO("yolo26n.pt")  # COCO-pretrained nano (newest nano in ultralytics 8.4)
    model.train(
        data=str(ML / "data" / "taco_chaar" / "data.yaml"),
        imgsz=640, epochs=100, patience=20, seed=0, deterministic=True,
        batch=16, workers=0, device=0,  # batch 16 @640 uses ~2.5 GB VRAM; workers>0 crashed here (Windows paging file too small)
        hsv_h=0.015, hsv_s=0.7, hsv_v=0.4,  # default HSV aug (blur comes from albumentations if installed)
        project=str(ML / "runs"), name="chaar-det-v1", exist_ok=True, plots=True,
    )
