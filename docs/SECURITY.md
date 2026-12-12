# Security & privacy

## Secrets
- All secrets are server-side environment variables (`DATABASE_URL`, `SESSION_SECRET`, `SUPERADMIN_PASSCODE`, `ANTHROPIC_API_KEY`, `CRON_SECRET`).
  No `NEXT_PUBLIC_` secrets exist. Server modules import `server-only`, so a client import fails the build.
- `.env*` is gitignored except `.env.example`, which holds no values.

## Authentication & authorisation
- Collector PINs and society passcodes are hashed with Node's **scrypt** (random salt) and compared in constant time. The superadmin passcode
  (env) is compared with `timingSafeEqual`.
- Sessions: HS256 JWT (jose) in an HttpOnly, SameSite=Lax, Secure (in production) cookie, valid 12 h.
- Every mutating or private route checks role and **society ownership** (`requireRole`, `requireManager`, and a society check inside the
  scan and correction services). Integration tests cover cross-society access (403) and role escalation.
- Household cards are reachable only by a 128-bit random token (22-char base64url). Card queries return that flat only.

## Abuse limits
- Sign-in: 10 attempts per 5 min per IP **and** 20 per hour per account, so a 4-digit PIN can't be brute-forced by rotating IPs.
  Side effect: someone can temporarily lock an account by hammering it.
- Scans: 30 per minute per collector. Public sandbox: 8 per hour per IP and 300 per day in total, which caps API spend.
- Verifier cost guard: at most 12 crops per bag and one request with a 12 s timeout.
- Limits are **in-memory per instance** (a deliberate simplification). On multi-instance hosting they are per instance, so move them to a
  shared store (Redis or Postgres) before scaling. `x-forwarded-for` is trusted for the client IP, which is correct behind Vercel's proxy.

## Input handling
- All bodies are validated with zod. Labels must exist in the rules pack. Boxes are normalised to 0..1. Lists are capped
  (100 detections, 500 flats).
- Uploads: ≤ 4 MB, JPEG/PNG/WebP, then decoded and **re-encoded with sharp** (pixel limit 40 MP). Non-images are rejected and EXIF metadata,
  including GPS, is stripped.
- SQL goes through Drizzle's parameterised `sql` tag only.
- Errors return a generic envelope. Details are logged, never returned.

## Privacy
- Stored: flat label, random token, collector display name, bag photos, and items. No resident names, phones or emails.
- Photos are deleted after **30 days** (`/api/cron/purge-images`, daily) unless the society opted in to training use.
- Photos and crops are sent to the Anthropic API for verification. Under Anthropic's commercial terms, API data is not used for training.
- `/privacy` explains this in plain language.

## Known gaps
- No CSRF token. This relies on SameSite=Lax cookies and JSON or multipart POSTs. Add Origin checks if embedding is ever allowed.
- No audit log beyond the `corrections` table.
- Demo credentials are public by design and only work for the synthetic demo society.

## Reporting
Please open a private security advisory on the GitHub repository.
