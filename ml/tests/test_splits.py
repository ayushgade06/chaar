import json
from pathlib import Path

ML = Path(__file__).resolve().parents[1]
ROOT = ML.parent
MANIFEST = json.loads((ML / "data_manifest.json").read_text())
CARD = json.loads((ROOT / "public" / "models" / "chaar-det-v1.json").read_text())


def test_no_image_in_two_splits():
    s = MANIFEST["splits"]
    seen = [f for v in s.values() for f in v]
    assert len(seen) == len(set(seen))
    # and no TACO batch (source) in two splits
    batches = {sp: {f.split("__")[0] for f in v} for sp, v in s.items()}
    assert not (batches["train"] & batches["val"] or batches["train"] & batches["test"] or batches["val"] & batches["test"])


def test_every_label_in_class_list():
    nc = len(MANIFEST["classes"])
    data = ML / "data" / "taco_chaar" / "labels"
    if not data.exists():  # data/ is gitignored; run scripts/prepare_taco.py to regenerate
        return
    for f in data.rglob("*.txt"):
        for line in f.read_text().split("\n"):
            if line.strip():
                assert 0 <= int(line.split()[0]) < nc, f


def test_golden_labels_in_class_list():
    for f in (ML / "golden").glob("*.json"):
        for d in json.loads(f.read_text())["detections"]:
            assert d["label"] in CARD["classes"]
            assert all(0 <= v <= 1 for v in d["bbox"])


def test_class_order_matches_model():
    assert CARD["classes"] == MANIFEST["classes"]
    import onnx, ast
    m = onnx.load(str(ROOT / "public" / "models" / "chaar-det-v1.onnx"))
    names = ast.literal_eval({p.key: p.value for p in m.metadata_props}["names"])
    assert [names[i] for i in range(len(names))] == CARD["classes"]
    # Shipped export is the classic head [1, 4+nc, anchors]; both decoders (chaar_onnx.py, src/lib/yolo.ts) also accept end-to-end [1, K, 6].
    assert [d.dim_value for d in m.graph.output[0].type.tensor_type.shape.dim] == [1, 4 + len(CARD["classes"]), 8400]
