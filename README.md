# ThyNet — Editorial Consumer Tech Storefront

Production-ready full-stack e-commerce platform built with Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion, TiDB Cloud (MySQL protocol), Prisma, NextAuth, Stripe Checkout + Webhooks, Zustand, Zod, and Resend.

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```powershell
   if (-not (Test-Path .env)) { Copy-Item .env.example .env }
   ```
   Start Docker Desktop, then start the local MySQL database:
   ```bash
   docker compose up -d db
   ```
   The included `docker-compose.yml` creates `volta_db` on `localhost:3306` with credentials matching `.env.example`. For TiDB Cloud, skip Docker and set `DATABASE_URL` to the Prisma connection URL for a dedicated store database with `sslaccept=strict`.

3. **Initialize database & seed the real phone catalog**
   ```powershell
   npm run db:setup
   ```
   - **Seeded Promo Codes:** `VOLTA10` (10% off), `WELCOME50` ($50 off orders over $300)

4. **Run development server**
   ```powershell
   npm run dev
   ```
   Open `http://localhost:3000`.

5. **Listen to Stripe Webhooks locally**
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```

6. **Run tests**
   ```bash
   npm test
   ```

## Renaming the Brand
Edit `src/config/brand.ts` to update the store name, tagline, support email, and free-shipping threshold globally.
