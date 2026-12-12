"""Copy 6 hand-picked multi-object TEST-split images to public/samples/ for the app demo (all dry scenes)."""
import json, sys
from pathlib import Path

ML = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ML))
from export import save_small  # noqa: E402

PICKS = ["batch_6__000057", "batch_6__000056", "batch_6__000017", "batch_11__000028", "batch_15__000076", "batch_11__000003"]
OUT = ML.parent / "public" / "samples"

if __name__ == "__main__":
    m = json.loads((ML / "data_manifest.json").read_text())
    OUT.mkdir(parents=True, exist_ok=True)
    meta = []
    for i, stem in enumerate(PICKS, 1):
        assert f"{stem}.jpg" in m["splits"]["test"], stem
        save_small(ML / "data" / "taco_chaar" / "images" / "test" / f"{stem}.jpg", OUT / f"sample-{i}.jpg")
        meta.append({"file": f"sample-{i}.jpg", "declaredStream": "dry",
                     "credit": f"TACO dataset ({stem.replace('__', '/')}), {m['credits'][stem + '.jpg']}, CC BY 4.0"})
    (OUT / "samples.json").write_text(json.dumps(meta, indent=1))
    print(json.dumps(meta, indent=1))
