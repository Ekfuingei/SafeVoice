# Deploy Database on Supabase

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click **New project**
3. Choose organization, name the project (e.g. `safevoice`), set a database password
4. Pick a region close to your users
5. Wait for the project to be created

## 2. Get connection strings

1. In your Supabase project, go to **Project Settings** (gear icon) → **Database**
2. Under **Connection string**, you'll see:
   - **URI** (direct) – for migrations
   - **Transaction pooler** – for app runtime (port 6543)

### For Prisma, you need two URLs:

**DATABASE_URL** (transaction pooler, for runtime):
```
postgresql://postgres.[PROJECT_REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true
```

**DIRECT_URL** (direct connection, for migrations):
```
postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT_REF].supabase.co:5432/postgres
```

Replace:
- `[PROJECT_REF]` – from Project Settings → General (e.g. `abcdefghijk`)
- `[YOUR-PASSWORD]` – your database password
- `[REGION]` – e.g. `us-east-1`, `eu-west-1`

## 3. Add to `.env`

```env
DATABASE_URL="postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT_REF].supabase.co:5432/postgres"
```

Or use the **Connection string** dropdown in Supabase → **URI** and copy. For the pooler, use **Transaction** mode and append `?pgbouncer=true`.

## 4. Run migrations

```bash
npx prisma migrate deploy
```

This applies all migrations to your Supabase database.

## 5. Seed the database

```bash
npm run db:seed
```

This adds Cameroon resources and admin users.

## 6. Generate Prisma client

```bash
npx prisma generate
```

## Vercel / deployment

In your hosting (Vercel, etc.) add:

- `DATABASE_URL` – transaction pooler URL with `?pgbouncer=true`
- `DIRECT_URL` – direct connection URL
- `GEMINI_API_KEY`
- `ENCRYPTION_KEY`
- Other env vars from `.env.example`

For Vercel build: Prisma will use `DIRECT_URL` for migrations. The build command should run `prisma generate` (already in `npm run build`).

## Troubleshooting

- **SSL**: Supabase requires SSL. Prisma uses it by default for `postgresql://`.
- **Connection refused**: Check the region and project ref.
- **Too many connections**: Use the pooler URL (`DATABASE_URL`) for the app, not the direct URL.
