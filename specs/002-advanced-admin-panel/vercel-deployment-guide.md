# Vercel Deployment Guide (owner steps)

Follow this after branch `003-postgres-deployment` is pushed to GitHub. See
[ADR-005](../../history/adr/ADR-005-postgresql-on-neon-for-vercel.md) for why the app uses PostgreSQL on Neon.
You need a GitHub account with the `novacart` repo and nothing else. Vercel's Hobby plan and Neon's
free plan are enough for a demo. Plans and UI labels can change, so follow what the screens show.

## 1. Make the PostgreSQL branch the production branch

Vercel deploys the repo's default branch to production.

1. On GitHub, open the repo, then **Settings → General → Default branch**.
2. Switch it to `003-postgres-deployment` and confirm.

## 2. Create the Vercel project

1. Go to vercel.com and choose **Continue with GitHub**. Authorize Vercel for your account, or only for the `novacart` repo.
2. Choose **Add New… → Project**, find `novacart`, then **Import**.
3. Framework Preset: **Next.js** (detected automatically).
4. Open **Build and Output Settings** and override **Build Command** with `npm run vercel-build`.
5. Open **Environment Variables** and add:

   | Name | Value |
   |---|---|
   | `SESSION_SECRET` | A long random string. Generate one with `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` |
   | `SEED_ADMIN_EMAIL` | Your admin email |
   | `SEED_ADMIN_PASSWORD` | A NEW strong password (not `admin12345`) |
   | `SEED_ADMIN_NAME` | e.g. `NovaCart Admin` |
   | `SEED_DEMO_MANAGERS` | `false` |

6. Click **Deploy**. **This first build is expected to fail** at `prisma migrate deploy`, because there is no database yet. Continue with step 3.

## 3. Add the Neon database

1. In the Vercel project, open the **Storage** tab, then **Create Database** (or Browse Marketplace), and choose **Neon**.
2. Accept the integration, pick a region close to your users, and create the database.
3. Connect it to the `novacart` project for **all environments**. Vercel then adds `DATABASE_URL`, `DATABASE_URL_UNPOOLED` and related variables automatically.
4. In **Settings → Environment Variables**, check that both `DATABASE_URL` and `DATABASE_URL_UNPOOLED` exist.

## 4. Redeploy

1. Open **Deployments**, then on the failed deployment open **⋯ → Redeploy**.
2. The build log should show `prisma migrate deploy` applying `20261221000000_postgres_baseline`, then `next build` succeeding.
3. Open the deployment URL. The storefront loads but has no products yet.

## 5. Seed the database once (from your computer)

This creates categories, products and your Super Admin in the hosted database.

1. In Vercel, open the Neon integration (Storage tab), then **Open in Neon** or the connection details, and copy the **direct** (unpooled) connection string.
2. In PowerShell, in the project folder, on branch `003-postgres-deployment`:

   ```powershell
   npm install
   ```
   Set these for this terminal window only, using your real values in place of the placeholders:
   ```powershell
   $env:DATABASE_URL="<direct connection string>"; $env:DATABASE_URL_UNPOOLED=$env:DATABASE_URL; $env:SEED_ADMIN_EMAIL="<your admin email>"; $env:SEED_ADMIN_PASSWORD="<same strong password as on Vercel>"; $env:SEED_ADMIN_NAME="NovaCart Admin"; $env:SEED_DEMO_MANAGERS="false"
   ```
   ```powershell
   npx prisma db seed
   ```
3. Close that terminal window afterwards, so the production connection string is not reused by accident.

Never run `npm run test:e2e`, `prisma migrate dev` or `prisma migrate reset` against this database.

## 6. Check the live site

1. Open the Vercel URL. Products and categories should appear.
2. Sign up as a customer, add to cart, and place an order.
3. Log in at `/login` with your admin email and password, then open `/admin` and check the new order is listed.
4. Optional: create a coupon and use it at checkout. Submit a review and approve it.
5. Share the URL (e.g. `https://novacart-xxxx.vercel.app`) with your reviewer.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Build fails: `Environment variable not found: DATABASE_URL_UNPOOLED` | Connect Neon to the project for all environments (step 3), or add the variable with the direct connection string, then redeploy. |
| Build fails at `prisma migrate deploy` with a timeout | Make sure `DATABASE_URL_UNPOOLED` is the direct (non-`-pooler`) string, then redeploy. |
| Page error mentioning `SESSION_SECRET` | Add `SESSION_SECRET` (step 2.5) and redeploy. |
| Site works but has no products | Run the seed (step 5). |
| Cannot log in as admin | Re-run the seed with the right `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD`; the seed updates the admin's password. |

## Local development after this change

`.env` now needs PostgreSQL URLs (see `.env.example`). Use a separate Neon database or branch for
local work and e2e tests, never the production one. To go back to the SQLite branch
(`002-advanced-admin-panel`), run `npx prisma generate` after switching branches.
