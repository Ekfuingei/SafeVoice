# SafeVoice Deployment Guide

Deployment architecture:
- **Frontend + API** → [Vercel](https://vercel.com)
- **Database** → [Supabase](https://supabase.com)
- **Scheduled jobs** → [Render](https://render.com) (retention cron)

---

## 1. Supabase (Database)

See [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) for setup.

After creating the project:
1. Run `npx prisma migrate deploy`
2. Run `npm run db:seed`
3. Copy `DATABASE_URL` and `DIRECT_URL` for Vercel

---

## 2. Vercel (Frontend + API)

### Connect repository

1. Go to [vercel.com](https://vercel.com) → Add New → Project
2. Import your GitHub repo
3. Framework: Next.js (auto-detected)
4. Root directory: `./` (or your repo root)

### Environment variables

Add these in Vercel → Project → Settings → Environment Variables:

| Variable | Value | Env |
|----------|-------|-----|
| `DATABASE_URL` | Supabase transaction pooler (port 6543, `?pgbouncer=true`) | Production, Preview |
| `DIRECT_URL` | Supabase direct connection (port 5432) | Production, Preview |
| `GEMINI_API_KEY` | Your Gemini API key | Production, Preview |
| `ENCRYPTION_KEY` | 64-char hex (run `npm run generate-secrets`) | Production, Preview |
| `JWT_SECRET` | 64-char hex for admin sessions | Production, Preview |
| `NEXT_PUBLIC_APP_URL` | Your Vercel URL, e.g. `https://safevoice.vercel.app` | Production |
| `CRON_SECRET` | Random secret for retention cron auth | Production |

### Build settings

- Build command: `prisma generate && next build` (or leave default)
- Output: Next.js (auto)
- Install command: `npm install`

### Deploy

Vercel deploys automatically on every push to `main`. Preview deployments are created for PRs.

---

## 3. Render (Retention Cron)

The retention cron clears expired report content daily. It calls the Vercel API.

### Setup

1. Go to [Render Dashboard](https://dashboard.render.com)
2. New → Blueprint
3. Connect the same GitHub repo
4. Render will read `render.yaml`

### Configure environment

After the cron job is created, set in Render → safevoice-retention → Environment:

| Variable | Value |
|----------|-------|
| `CRON_TARGET_URL` | `https://YOUR_VERCEL_DOMAIN/api/cron/retention` |
| `CRON_SECRET` | Same value as `CRON_SECRET` in Vercel |

### Schedule

Default: daily at 03:00 UTC (`0 3 * * *`). Change in `render.yaml` if needed.

---

## 4. GitHub Actions

### CI (`.github/workflows/ci.yml`)

Runs on every push and PR to `main` and `develop`:
- Lint
- Unit tests
- Build

Add repository secrets for build (optional; placeholders work for build):

- `DATABASE_URL` – if build needs DB (e.g. for SSG of DB-backed pages)
- `GEMINI_API_KEY`
- `ENCRYPTION_KEY`

### Deploy to Vercel (`.github/workflows/deploy-vercel.yml`)

Runs on push to `main`. Requires:

- `VERCEL_TOKEN` – from [Vercel Account Settings → Tokens](https://vercel.com/account/tokens)
- `VERCEL_ORG_ID` – from `.vercel/project.json` or Vercel project settings URL
- `VERCEL_PROJECT_ID` – same

**Note:** If you use Vercel’s native GitHub integration, deploys happen automatically and this workflow is optional.

---

## 5. Branch strategy & protection

- `main` – production
- `develop` – staging (optional)
- PRs → CI runs; merge to `main` → deploy

### Recommended GitHub branch protection (main)

In repo Settings → Branches → Add rule for `main`:

- Require a pull request before merging
- Require status checks to pass (select the `ci` workflow)
- Require branches to be up to date before merging
- Do not allow bypassing

---

## 6. Checklist

- [ ] Supabase project created, migrations applied, seeded
- [ ] Vercel project connected, env vars set
- [ ] `NEXT_PUBLIC_APP_URL` set to production URL
- [ ] Render cron created, `CRON_TARGET_URL` and `CRON_SECRET` set
- [ ] GitHub Actions CI passing
- [ ] Custom domain configured (Vercel, Supabase) if needed
