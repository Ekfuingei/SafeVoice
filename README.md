# SafeVoice Cameroon

Anonymous GBV & Abuse Reporting Platform | Cameroon Launch

## What it is

SafeVoice Cameroon is an anonymous, AI-powered platform where survivors and witnesses of gender-based violence, sexual assault, child abuse, and human trafficking can safely report incidents and be connected to verified support — NGOs, legal aid, hospitals, and police — without ever revealing their identity.

## Features

- **Anonymous reporting** — No accounts, no IP logging, no cookies
- **Quick Exit button** — One click to leave safely
- **Urgent flow** — Immediate danger skips contact options, shows emergency numbers first
- **Timing & location** — Optional: when (today/this week/past), region, town, quarter
- **Multilingual** — 50+ Cameroonian languages via Gemini: Ewondo, Bassa, Fulfulde, Lamnso, Kenyang, Ghomala, Gbaya, Baka, Mafa, Giziga, and more
- **AI-powered** — Gemini analyzes reports, classifies incidents, matches resources
- **Victim-controlled contact** — Anonymous inbox, WhatsApp bridge, or optional direct
- **Admin dashboard** — NGO partners view anonymised cases, reply, refer to other orgs
- **Audit logging** — All admin actions logged
- **Export** — Anonymised CSV/JSON for donor reporting
- **WhatsApp bot** — Conversational flow, auto-clear reminder (Phase 2)
- **WhatsApp bridge** — Twilio Proxy for masked numbers (Option B)

## Quick start

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env: add DATABASE_URL, DIRECT_URL (from Supabase), GEMINI_API_KEY, ENCRYPTION_KEY
# Or run: npm run generate-secrets

# Supabase database setup (see docs/SUPABASE_SETUP.md)
npx prisma generate
npx prisma migrate deploy
npm run db:seed

# Run development server
npm run dev
```

- **Web app**: http://localhost:3000  
- **Partner dashboard**: http://localhost:3000/admin/login  
  - Admin: `admin@safevoice.cm`  
  - Security (Gendarmerie): `gendarmerie@safevoice.cm`  
  - Government (MINPROFF): `minproff@safevoice.cm`  
  - Password: `safevoice2024` (change in production!)

## Environment variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Supabase PostgreSQL (transaction pooler, port 6543, `?pgbouncer=true`) |
| `DIRECT_URL` | Supabase PostgreSQL (direct connection for migrations) |
| `GEMINI_API_KEY` | Google AI Studio API key for Gemini |
| `ENCRYPTION_KEY` | 64-char hex (run `npm run generate-secrets`) |
| `JWT_SECRET` | 64-char hex for admin sessions (optional) |

## Project structure

```
src/
├── app/
│   ├── api/           # Report, case lookup, admin, WhatsApp webhook
│   ├── admin/         # Admin login + dashboard
│   ├── case/[code]/   # Victim case status page
│   └── page.tsx       # Main report flow
├── components/
│   ├── QuickExit.tsx
│   ├── ReportFlow.tsx
│   └── CaseStatus.tsx
└── lib/               # db, encryption, Gemini, case codes
```

## Safety & privacy

- No user accounts or registration
- Report content encrypted at rest (AES-256)
- No IP logging (configure server to discard)
- No third-party analytics or tracking
- Anonymous case codes for follow-up
- Quick Exit redirects to Google

## Testing

```bash
# Unit tests (no server needed)
npm run test

# Unit tests in watch mode
npm run test:watch

# Integration tests (requires dev server: npm run dev)
TEST_BASE_URL=http://localhost:3000 npm run test:integration

# Security tests (requires dev server)
TEST_BASE_URL=http://localhost:3000 npm run test:security

# E2E tests (Playwright - starts server automatically)
npm run test:e2e
```

| Script | Description |
|--------|-------------|
| `test` | Run all unit tests |
| `test:unit` | Unit tests only |
| `test:integration` | API integration tests (server must be running) |
| `test:security` | Security tests (auth bypass, injection, rate limits) |
| `test:e2e` | End-to-end browser tests |

## License

Proprietary — SafeVoice Cameroon
