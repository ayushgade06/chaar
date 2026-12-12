# Chaar · चार

**Four streams. One photo. Proof at every doorstep.**

Since 1 April 2026, India's Solid Waste Management Rules require every household to split its waste four ways:
**wet, dry, sanitary and special care**. Nobody checks at the door. Chaar gives the waste collector a two-second check:
scan the flat's door QR, photograph the open bag, and see what is in the wrong stream. The household gets a report card in
Marathi, Hindi or English, and the society gets a compliance dashboard and a monthly record.

Built for **Arbiter Hacks V1, Theme track "Rethinking Waste"**.

**Live: https://chaar-tau.vercel.app** · try a sample at [/#try](https://chaar-tau.vercel.app/#try) · society dashboard at [/manage](https://chaar-tau.vercel.app/manage) (demo passcode `demo1234`) · collector app at [/collect](https://chaar-tau.vercel.app/collect) on a phone (Sunita (demo), PIN `1234`).

> **Status, honestly.** Chaar is working software, not a proven intervention. It has **not** been piloted in a real society.
> The dashboard you can open is a **synthetic demo society**, clearly labelled. The on-device detector is trained on public
> litter photos (TACO) and is weak (test mAP50 0.17). The Claude verifier does most of the work. See [Limitations](#limitations).

## What it does

| Surface | Who | What |
|---|---|---|
| **Collector app** `/collect` (installable PWA) | Waste collector | PIN sign-in → scan door QR (or pick the flat) → tap the declared bag → photo → on-device detection → AI double-check → verdict with fixes. One-tap corrections. Works offline: scans queue on the phone and sync later. |
| **Household card** `/h/<token>` | Each flat | Private link on the door card. Latest bag with boxes on the photo, what went wrong and how to fix it, an 8-week trend and a "what goes where" guide, in en/hi/mr. WhatsApp share. |
| **Society dashboard** `/s/<id>` | Society manager | % bags fully segregated, mean score, special-care items intercepted, ₹ of recyclables at risk, weekly trend, contamination by bag, most-misplaced items, flats needing help, collector coverage. |
| **Monthly report** `/s/<id>/report` | Manager | Printable A4 compliance record with method and sources. |
| **Door cards** `/s/<id>/qr` | Manager | A4 sheet, 8 QR cards per page, trilingual. |
| **Try it** `/#try` | Anyone | The real pipeline on a sample or your own photo. Nothing is stored. |
| **Rules** `/rules` · **Impact & model card** `/impact` | Anyone | The rules pack the scorer uses, and measured numbers with real vs synthetic data kept apart. |

## How a bag is checked

```
photo ──► on-device YOLO (onnxruntime-web, WebGPU → WASM)          provisional verdict in the browser
            │  conf ≥ τ_hi (0.86): accept
            │  τ_lo (0.10) ≤ conf < τ_hi: crop → verifier (max 12 crops)
            │  conf < τ_lo: drop
            ▼
server ──► Claude (claude-haiku-5-5), one structured-output call:
            1. verify each uncertain crop (label + high/medium/low)
            2. sweep the whole photo for anything missed, hazards first
            "low" or "unknown" ⇒ needs a human check, never penalised
            ▼
rules engine (packages/rules) ──► score 0–100, grade, misplaced items, ₹ recoverable / at risk
```

The scorer is data, not code: `packages/rules/catalog.ts` holds the `IN-SWM-2026` pack (27 items, four streams,
penalties, scrap rates, all strings in en/hi/mr). A new city's rules are a new pack.

## Measured results

From `ml/EVAL.md` and `ml/VLM_EVAL.md` (both reproducible with the scripts they name):

| | label precision | label recall |
|---|---|---|
| On-device detector only | 36.4 % | 26.7 % |
| Detector + Claude verifier | **84.0 %** | **70.0 %** |

20 held-out TACO test images. Verifier: 20/20 calls ok, p50 4.4 s, about 2.6k input and 0.5k output tokens per image.
Detector: 9.9 MB ONNX, CPU p50 42 ms; in Chrome on WebGPU about 215 ms per photo once warm (the first run takes about 14 s for WebGPU warm-up). Small sample, wrong domain (outdoor litter, not Indian household bags): a smoke test, not a benchmark.

## Run it locally

Needs Node ≥ 22 and a Postgres database (a free [Neon](https://neon.tech) project works).

```bash
npm install                # also copies the onnxruntime-web WASM into public/ort
cp .env.example .env.local # fill in DATABASE_URL, SESSION_SECRET, SUPERADMIN_PASSCODE, ANTHROPIC_API_KEY
npm run db:migrate
npm run db:seed            # rules pack, detector model row, and the synthetic demo society
npm run dev                # http://localhost:3000
```

Demo logins (synthetic society only): manager passcode `demo1234`; collectors **Sunita (demo)** PIN `1234`, **Rekha (demo)** PIN `5678`.
Without `ANTHROPIC_API_KEY` the verifier is off and scans use the detector alone. `VLM_MODE=fixture` is for tests: it shows a TEST MODE banner.

| Script | |
|---|---|
| `npm test` | Unit + API integration + detector parity tests (Vitest, in-memory Postgres) |
| `npm run test:e2e` | Playwright end-to-end tests (starts a dev server with the fixture verifier) |
| `npm run typecheck` · `npm run lint` | |
| `npx tsx --conditions react-server scripts/vlm-eval.mts` | Re-run the detector vs verifier ablation (live API calls) |

Detector training lives in `ml/` (Python, Ultralytics); see `ml/DATASET_CARD.md` and `ml/EVAL.md`.

## Docs

- [Architecture](docs/ARCHITECTURE.md): components, data model, request flow, design decisions
- [API](docs/API.md): every endpoint, auth and errors
- [Security & privacy](docs/SECURITY.md)
- [Deployment](docs/DEPLOY.md) · [Testing](docs/TESTING.md) · [Pilot protocol](docs/PILOT.md)

## Limitations

- **No field pilot.** No real society has used Chaar. All dashboard data in the demo is generated (`db/seed-lib.ts`, seeded PRNG,
  no built-in improvement trend), and `/impact` reports demo data separately from real scans.
- **Weak, off-domain detector.** TACO has about 1.5k outdoor litter photos and almost no wet, sanitary or special-care waste.
  Collecting a consented Indian four-stream dataset is the main next step. The correction export (`/api/export/corrections`) exists for that.
- **Translations** of Hindi and Marathi strings were drafted with AI assistance and need native-speaker review.
- **Scrap rates** come from one Maharashtra aggregator site (unverified). Rupee figures are estimates.
- **Rate limits are in-memory** (per server instance). Use a shared store before scaling out.

## Licences

- Code: **MIT** ([LICENSE](LICENSE)).
- Detector training data: **TACO**, CC BY 4.0 (Proença & Simões, 2020). Sample photos in `public/samples/` are TACO images, credited in `samples.json`.
- The detector was trained with **Ultralytics** (AGPL-3.0). The training scripts in `ml/` use it. The exported ONNX model is run with
  onnxruntime-web, not Ultralytics. Ultralytics' licence terms may still apply to the model weights. This repository is public and open source.

## AI assistance disclosure

This project was built with heavy AI assistance (Anthropic's Claude, as a coding agent) for code, documentation, model training scripts and
the Hindi/Marathi drafts. A human chose the problem and the product direction. The product itself calls the Claude API at runtime to verify detections.
