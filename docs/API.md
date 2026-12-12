# API

JSON over HTTPS. Errors always look like `{"error":{"code","message"}}` with codes
`UNAUTHORIZED` 401 · `FORBIDDEN` 403 · `NOT_FOUND` 404 · `PAYLOAD_TOO_LARGE` 413 · `VALIDATION` 422 · `RATE_LIMITED` 429 · `UPSTREAM` 502 · `INTERNAL` 500.
Internal errors never include stack traces or SQL. They are logged server-side as structured `route_error` lines.

Sessions are an HttpOnly, SameSite=Lax cookie `chaar_session` (HS256 JWT, 12 h) with role `collector`, `manager` or `superadmin`.

## Auth
| Method & path | Body | Notes |
|---|---|---|
| `POST /api/auth/collector` | `{societyId, collectorId, pin}` | 10 per 5 min per IP, 20 per hour per collector |
| `POST /api/auth/manager` | `{societyId, passcode}` or `{superadmin: true, passcode}` | Same limits, per society / superadmin |
| `POST /api/auth/logout` | | 204 |

## Public
| | |
|---|---|
| `GET /api/health` | `{db, vlm: live|fixture|off, version}`. 503 if the DB is down. |
| `GET /api/societies` | Society list for sign-in pickers (id, name, city, isDemo). |
| `GET /api/societies/:id/collectors` | Collector display names for the PIN screen. |
| `GET /api/h/:token` | Household card data for one flat. 60 per min per IP. |
| `GET /api/h/:token/image/:scanId` | That flat's bag photo (only if the scan belongs to the token). |
| `GET /api/impact` | Aggregates; real and synthetic reported separately. |
| `POST /api/try` | Multipart `image` + `meta {declaredStream, modelVersion, detections[]}`. Runs the full pipeline, **stores nothing**. 8 per hour per IP, 300 per day in total. |

## Collector
| | |
|---|---|
| `GET /api/households` | Flats of the collector's society (token, flat, language) for the manual picker and offline cache. |
| `GET /api/households/resolve?token=` | Flat for a scanned QR, same society only. |
| `POST /api/scans` | Multipart `image` (JPEG/PNG/WebP, ≤ 4 MB) + `meta` (see below). 201 new, 200 replay of the same `clientScanId`. 403 for another society's household. 30 per min per collector. |
| `GET /api/scans` | The collector's 30 most recent scans. |
| `POST /api/scans/:id/corrections` | `{detectionId?, newLabel, bbox?}`. `newLabel` is a pack label, or `"none"` to remove (needs `detectionId`). Returns the rescored scan. Collectors and managers of that society, or superadmin. |
| `GET /api/scans/:id/image` | Same-society only. |

`meta`: `{clientScanId: uuid, householdToken, declaredStream: wet|dry|sanitary|special_care, capturedAt: ISO, modelVersion|null,
detectorRuntime: webgpu|wasm|none, detections: [{label, confidence, bbox:[x,y,w,h] normalised}] (≤100), provisionalScore, latencyMs}`.

Scan response: `{scanId, declaredStream, finalScore, provisionalScore, grade, segregated, needsReview, inrRecoverable, inrAtRisk, vlmStatus, capturedAt,
items: [{detectionId, label, stream, confidence, source, vlmConfidence, misplaced, needsHuman, reason, bbox}]}`.

## Manager (own society) / superadmin
| | |
|---|---|
| `GET /api/societies/:id/dashboard?range=7d|30d` | KPIs, contamination by stream, top misplaced, 8-week trend, flats needing help, daily coverage (IST). |
| `GET /api/societies/:id/report?month=YYYY-MM` | Monthly record (IST month). |
| `POST /api/admin/societies/:id/households` | `{pattern, language}`. Patterns: `A-101..A-410` (floors × units), `B-1..B-12`, comma lists. Max 500. Existing flats skipped. |
| `POST /api/admin/societies/:id/collectors` | `{displayName, pin, language}` |

## Superadmin
| | |
|---|---|
| `POST /api/admin/societies` | `{name, city, passcode (≥8), rulesPackId}` |
| `GET /api/export/corrections` | NDJSON of human corrections; image URLs only where consented. |

## Scheduled
`GET|POST /api/cron/purge-images` with `Authorization: Bearer $CRON_SECRET`. Deletes photos older than 30 days without training consent.
