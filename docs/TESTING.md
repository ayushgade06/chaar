# Testing

| Layer | Command | What it covers |
|---|---|---|
| Rules engine | `npm test` (`packages/rules/rules.test.ts`) | 12 hand-computed bags (penalties, grades, ₹ at risk, abstention), catalog completeness in 3 languages |
| Pure logic | `npm test` (`src/lib/pure.test.ts`) | Confidence router + crop cap, IoU, detector/verifier merge policy, offline-queue backoff, flat-pattern expansion (incl. DoS guard), YOLO letterbox/decode/NMS in both output layouts |
| API integration | `npm test` (`test/api.test.ts`) | Real route handlers + real migrations on in-memory Postgres (PGlite), real sharp, fixture verifier. Auth failures, 422 validation, scan routing and scoring, idempotent replay, cross-society 403, corrections + rescoring, manager isolation, dashboard KPIs vs a direct SQL recount, household-card scoping, sandbox stores nothing, demo data never counted as real |
| Detector parity | `npm test` (`test/parity.test.ts`) | The shipped ONNX through the browser's TypeScript pre/post-processing matches ≥ 90 % of confident Python golden detections (`ml/golden`). Skips only if the model files are absent. |
| End-to-end | `npm run test:e2e` | Playwright (desktop Chrome + Pixel 7): landing sandbox run, rules page, manager sign-in → dashboard → 7-day range → report → door cards, wrong passcode, signed-out redirect, collector PIN → manual flat → declared bag → photo → verdict → history, household card language switch |
| ML | `ml/.venv/Scripts/python -m pytest ml/tests` | Split disjointness, class order matches the exported model and its output shape |
| Static | `npm run typecheck`, `npm run lint`, `npm run build` | |

Last run (2026-12-12): Vitest 44/44, Playwright 7/7, pytest 4/4. Typecheck, lint and build are clean.

E2E notes: Playwright starts `next dev` with `VLM_MODE=fixture`, so no API tokens are spent and a TEST MODE banner shows. It uses the
database in `.env.local`. Scans land in the demo society, whose data is always reported as synthetic.

Live checks done by hand: a sample photo through `/api/scans` with the real Claude verifier (vlmStatus ok, about 8 s), the
verifier ablation in `ml/VLM_EVAL.md`, and sign-in brute-force throttling (429 after 10 attempts).

Production check (2026-12-12, https://chaar-tau.vercel.app): `/api/health` reports db ok and verifier live. All pages return 200, and the model, WASM
runtime, service worker and manifest are served. Manager sign-in → dashboard and report render with data. A collector scan through the live
Claude verifier returned 201 in 8.3 s. The household card and its photo load. The sandbox works. The purge schedule route returns 401 without the
secret and runs with it. In Chrome, "Try it" ran the detector on WebGPU (13.6 s cold, 215 ms warm), then the AI check (8–9 s, about 5k tokens).
