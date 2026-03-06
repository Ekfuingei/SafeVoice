# Deploy SafeVoice Backend to Render

This guide walks you through deploying the full SafeVoice app (frontend + API) to Render as a Web Service.

---

## Prerequisites

- [x] Supabase database set up (see [SUPABASE_SETUP.md](./SUPABASE_SETUP.md))
- [x] Migrations applied (`npx prisma migrate deploy`)
- [x] Database seeded (`npm run db:seed`)

---

## Step 1: Create a Render account

1. Go to [render.com](https://render.com)
2. Sign up or log in (GitHub login is recommended)

---

## Step 2: Create a new Web Service

1. Click **New +** → **Web Service**
2. Connect your GitHub account if prompted
3. Select the repository: **Ekfuingei/SafeVoice**

---

## Step 3: Configure the service

Use these settings:

| Setting | Value |
|---------|-------|
| **Name** | `safevoice` (or any name you prefer) |
| **Region** | Choose closest to your users (e.g. Frankfurt, Oregon) |
| **Branch** | `main` |
| **Root Directory** | Leave empty |
| **Runtime** | **Node** |
| **Build Command** | `npm install && npx prisma generate && npm run build` |
| **Start Command** | `npm run start` |

---

## Step 4: Choose instance type

- **Free**: 750 hours/month, spins down after 15 min idle
- **Starter** ($7/mo): Always on, better for production

For production, choose **Starter** or higher.

---

## Step 5: Add environment variables

Click **Advanced** → **Add Environment Variable**, then add:

| Key | Value | Notes |
|-----|-------|-------|
| `DATABASE_URL` | Your Supabase **transaction pooler** URL | Port 6543, include `?pgbouncer=true` |
| `DIRECT_URL` | Your Supabase **direct** connection URL | Port 5432 |
| `GEMINI_API_KEY` | Your Gemini API key | From [Google AI Studio](https://aistudio.google.com) |
| `ENCRYPTION_KEY` | 64-char hex string | Run `npm run generate-secrets` locally |
| `JWT_SECRET` | 64-char hex string | Same script |
| `NEXT_PUBLIC_APP_URL` | `https://YOUR-RENDER-URL.onrender.com` | Update after first deploy (see Step 7) |
| `CRON_SECRET` | Random secret for cron auth | e.g. run `openssl rand -hex 32` |

### Where to get Supabase URLs

1. Supabase Dashboard → your project → **Settings** → **Database**
2. **Connection string** → **URI**
3. Copy both:
   - **Transaction** (pooler) → use for `DATABASE_URL`, add `?pgbouncer=true`
   - **Session** or **Direct** → use for `DIRECT_URL`

---

## Step 6: Deploy

1. Click **Create Web Service**
2. Render will:
   - Clone your repo
   - Run `npm install`
   - Run `prisma generate` and `npm run build`
   - Start the app with `npm run start`

3. Wait 5–10 minutes for the first build
4. Check the **Logs** tab for any errors

---

## Step 7: Set the app URL

After the first deploy:

1. Copy your service URL (e.g. `https://safevoice-xxxx.onrender.com`)
2. Go to **Environment** in the Render dashboard
3. Update `NEXT_PUBLIC_APP_URL` to this URL
4. Trigger a **Manual Deploy** (Deploy → Deploy latest commit) so the new value is used

---

## Step 8: Run migrations (if not done yet)

If you haven’t run migrations on Supabase yet:

1. In Render → **Shell** tab
2. Run:
   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```

If migrations were already run locally or via another process, skip this.

---

## Step 9: Update the retention cron (optional)

If you use the Render cron job for retention:

1. Go to your **safevoice-retention** cron job in Render
2. Update `CRON_TARGET_URL` to:
   ```
   https://YOUR-RENDER-URL.onrender.com/api/cron/retention
   ```
3. Ensure `CRON_SECRET` matches the value in your Web Service

---

## Troubleshooting

### Build fails with "Cannot find module"
- Ensure `prisma generate` runs in the build command before `npm run build`

### "Application failed to respond"
- Check that the start command is `npm run start` (which runs `next start`)
- Next.js listens on `process.env.PORT` by default; Render sets this for you

### Database connection errors
- Use the **transaction pooler** URL for `DATABASE_URL` (port 6543)
- Use the **direct** URL for `DIRECT_URL` (port 5432)

### Free tier sleeping
- On the free plan, the service sleeps after ~15 minutes of no traffic
- First request after sleep can take 30–60 seconds
- For production, use the Starter plan ($7/mo)

---

## Summary

| Step | Action |
|------|--------|
| 1 | Create Render account |
| 2 | New → Web Service → connect SafeVoice repo |
| 3 | Set build: `npm install && npx prisma generate && npm run build` |
| 4 | Set start: `npm run start` |
| 5 | Add all environment variables |
| 6 | Create Web Service |
| 7 | Update `NEXT_PUBLIC_APP_URL` after first deploy |
| 8 | Run migrations in Shell if needed |
| 9 | Update cron `CRON_TARGET_URL` if using retention job |
