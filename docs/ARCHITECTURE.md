# Architecture

One Next.js 16 app (App Router, Cache Components, React 19) on Node, one Postgres database, one external API (Claude).
The detector runs in the collector's browser.

```
 Collector phone (PWA)                         Server (Next.js route handlers, Node)              Postgres (Neon)
 ─────────────────────                         ─────────────────────────────────────              ───────────────
 QR (BarcodeDetector → jsQR)                   POST /api/scans                                    societies, households (token)
 photo → prepareImage (≤1280 px JPEG)  ──────► zod-validate meta, size/MIME checks                collectors (scrypt PIN)
 YOLO ONNX (onnxruntime-web)                   sharp: EXIF-rotate, re-encode (rejects non-images) scans, detections, corrections
   letterbox 640, decode + NMS (yolo.ts)       route(): accept / crop-to-verify / drop            images (bytea, 30-day purge)
 provisional score (packages/rules)            Claude: verify crops + sweep (one call) ─────────► model_versions, rules_packs
 offline queue (IndexedDB, idb-keyval)         merge() → scoreBag() → transaction insert
 service worker (shell + model cache)  ◄────── final verdict JSON
```

## Code map

| Path | What |
|---|---|
| `packages/rules/` | Rules packs (`catalog.ts`) and the pure scorer (`score.ts`). Shared by browser and server. |
| `src/lib/yolo.ts` | Letterbox, tensor conversion, YOLO decode (classic `[1,4+nc,N]` and end-to-end `[1,K,6]`) + class-wise NMS. Pure. |
| `src/lib/detector.ts` | Loads the ONNX model (WebGPU, falling back to WASM), runs detection in the browser. |
| `src/lib/pipeline.ts` | Confidence router (`route`), IoU, and the detector/verifier merge policy (`merge`). Pure. |
| `src/lib/vlm.ts` | Claude call: structured output (zod schema built from the pack), prompt caching on the system prompt, timeout + one retry, fixture mode. |
| `src/lib/scan-service.ts` | `analyzeBag` (image → verdict), `createScan` (idempotent, transactional), `correctScan` (supersede + rescore). |
| `src/lib/queries.ts` | Dashboard, monthly report, household card, impact aggregates (SQL, IST-aware). |
| `src/lib/session.ts`, `guard.ts`, `http.ts` | JWT cookie sessions (jose), role guards, error envelope, rate limiting. |
| `src/lib/queue.ts` | Offline scan queue with exponential backoff (`queue-policy.ts`). |
| `src/app/` | Pages (`/`, `/collect`, `/h/[token]`, `/s/[id]/…`, `/manage`, `/admin`, `/rules`, `/impact`, `/privacy`) and `api/` routes. |
| `db/` | Drizzle schema, SQL migrations, seed (rules pack, model row, synthetic demo society). |
| `ml/` | Dataset build (TACO → Chaar labels), training, ONNX export, calibration, golden outputs, evaluation. |
| `public/models/` | `chaar-det-v1.onnx` + `.json` (classes, thresholds, metrics). `public/ort/` is copied from onnxruntime-web on install. |

## Data model (db/schema.ts)

- `rules_packs` / `catalog_items`: the pack in the DB, for auditability. The scorer reads the TypeScript pack.
- `societies` (`is_demo`), `households` (unique 128-bit `token`, unique `(society, flat_label)`), `collectors` (scrypt PIN hash).
- `scans`: `client_scan_id` unique (idempotency), declared stream, provisional and final score, grade, `segregated`, `needs_review`, ₹ figures,
  `vlm_status` (`ok|skipped|failed|timeout|disabled`), tokens, `latency_ms` json, `is_synthetic`.
- `detections`: label, stream, bbox (normalised xywh), `source` (`detector|vlm_verify|vlm_sweep|human`), verifier confidence and reason,
  `misplaced`, `needs_human`, `superseded` (corrections never delete history).
- `corrections`: old → new label, by whom. `images`: bytea, `consent_for_training`.

## Design decisions

- **Hybrid detector + verifier.** The browser model gives an instant provisional answer and works offline. The verifier fixes its mistakes and
  finds what it missed. Merge priority: verifier (high) > detector (≥ τ_hi) > verifier (medium). The verifier may abstain; abstained items
  are flagged for a human and never penalised.
- **Thresholds from data.** `ml/calibrate.py` picks τ_hi for precision on the validation split and τ_lo to bound recall loss (fallback 0.10
  for this weak model). The values live in the model JSON and the `model_versions` row.
- **Rules as data.** Penalties, items, rates and translations live in one pack, so changes are reviewable and testable (`rules.test.ts`).
- **Images in Postgres** (not object storage): private by default, one less service, and deleted by one SQL statement after 30 days.
  Ceiling: roughly 2.5k scans per 0.5 GB. Move to object storage at volume.
- **Idempotent uploads.** The client generates `clientScanId`. Replays (offline queue retries) return the existing scan.
- **No temperature.** Current Claude models don't take sampling parameters. Determinism comes from structured outputs with an enum of
  pack labels and `effort: low`.
- **Honest data separation.** Synthetic rows (`is_synthetic`) and anything in a demo society are reported separately on `/impact`.
