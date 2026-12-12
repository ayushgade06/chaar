# Deployment (Vercel + Neon)

The production deployment (https://chaar-tau.vercel.app) runs on **Vercel** (Node runtime, Fluid Compute) with **Neon Postgres**.

## 1. Database
1. Create a Neon project and copy the **pooled** connection string.
2. Locally, with `DATABASE_URL` in `.env.local`:
   ```bash
   npm run db:migrate
   npm run db:seed        # rules pack, model row, synthetic demo society (skip the demo with care if this is a real deployment)
   ```

## 2. Vercel project
```bash
npm i -g vercel        # or use npx vercel
vercel login
vercel link            # create or link the project
```
Set environment variables for **Production** (and Preview if you use it):

| Variable | Value |
|---|---|
| `DATABASE_URL` | Neon pooled URL |
| `SESSION_SECRET` | 32+ random bytes, base64url |
| `SUPERADMIN_PASSCODE` | long random string |
| `ANTHROPIC_API_KEY` | your key (server-side only) |
| `VLM_MODEL` | `claude-haiku-5-5` |
| `VLM_MODE` | `live` (never `fixture` in production) |
| `CRON_SECRET` | 16+ random characters (the daily purge schedule sends it) |
| `PUBLIC_URL` | `https://<your-domain>` (printed on QR door cards) |

```bash
printf '%s' "$VALUE" | vercel env add NAME production
vercel deploy --prod
```

`postinstall` copies the onnxruntime-web WASM into `public/ort/`. The detector model (`public/models/`, 9.9 MB) is committed and served statically.

## 3. Scheduled purge
`vercel.json` declares a daily Vercel **Schedule** (`purge-images`, 21:30 UTC = 03:00 IST) that calls `GET /api/cron/purge-images`
with `Authorization: Bearer $CRON_SECRET`. Check it with `vercel schedules list` and run it once with `vercel schedules invoke purge-images`.

## 4. Verify
```bash
curl https://<domain>/api/health      # {"db":"ok","vlm":"live",...}
```
Then: open `/`, run a sample in "Try it" (watch for the on-device badge and the AI check), sign in at `/manage` with the demo
passcode, and complete one collector scan on a phone.

## Limits to know
- Request bodies are capped at 4.5 MB by Vercel. The app caps images at 4 MB and the client resizes to ≤ 1280 px first.
- Rate limits are per instance (in-memory). Fine for a demo; move them to a shared store at scale.
