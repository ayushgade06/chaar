# chaar-det-v1 — evaluation

Numbers below are copied from `ml/eval/metrics.json` (written by `ml/calibrate.py`); re-run that script to reproduce.

## Model
- YOLO26 nano (Ultralytics, COCO-pretrained), fine-tuned 640 px on `taco_chaar` (see `DATASET_CARD.md`).
- Trained to early stop at epoch 40 (patience 20; best checkpoint by val fitness). RTX 3050 6 GB, batch 16.
- Exported to ONNX (opset 18, 9.9 MB, output `[1, 16, 8400]` = 4 box + 12 class scores). Runs in the browser via onnxruntime-web (WebGPU → WASM).

## Test split (Ultralytics val, conf 0.001, IoU 0.6)
| metric | value |
|---|---|
| mAP50 | **0.171** |
| mAP50-95 | 0.128 |
| precision / recall | 0.210 / 0.220 |

Per-class AP50: pet_bottle 0.49 · glass_bottle 0.27 · multilayer_wrapper 0.23 · thermocol 0.22 · metal_can 0.21 · paper_cup 0.15 ·
plastic_carry_bag 0.14 · cardboard 0.12 · plastic_container 0.09 · paper_newspaper 0.08 · soiled_tissue 0.04 · tetra_pak 0.03.
Confusion matrices and the PR curve: `ml/eval/*.png`.

**This is a weak detector.** TACO is ~1.5k outdoor litter photos; most Chaar classes have few examples and wet, sanitary and
special-care waste are essentially absent. The detector is a fast first pass, not the judge.

## Router thresholds (validation split, `ml/eval/calibration.csv`)
- **τ_hi = 0.86**: lowest threshold with ≥ 20 accepted val detections at the best achievable precision (0.90). The 0.95 target was
  **not** met, so every detection below 0.86 goes to the verifier.
- **τ_lo = 0.10 (fallback)**: no threshold kept recall loss ≤ 3 % (max detector recall on val is 0.58), so τ_lo bounds verifier
  cost instead; at most 12 crops per bag are sent (`MAX_CROPS`). The verifier's full-photo sweep is what recovers missed items.

## Latency (CPU, onnxruntime, letterbox + inference + decode, 100 test images)
p50 41.6 ms, p95 479 ms on an Intel 12-core laptop CPU (Windows 11). Browser timings are recorded per scan (`latency_ms.detector`).

## Detector + verifier
See `VLM_EVAL.md`: on 20 held-out images, adding the Claude verifier raised label precision 36 % → 84 % and recall 27 % → 70 %.

## Parity
`test/parity.test.ts` runs the shipped ONNX through the TypeScript pre/post-processing used in the browser and matches ≥ 90 % of
confident (≥ 0.4) golden detections from the Python reference (`ml/chaar_onnx.py`, `ml/golden/`). It passes.
