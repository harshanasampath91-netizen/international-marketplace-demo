# International Multi-Vendor E-commerce Marketplace Platform

A modern, responsive, international multi-vendor marketplace built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Lucide Icons**, and **Supabase (PostgreSQL + Auth + Storage + RLS)**.

## Core Architecture

- **One Central Marketplace**: Owned and governed by a single Super Admin (`/admin`).
- **Independent Seller Stores**: Approved sellers operate customized stores at `/store/[slug]` and manage their own catalog, inventory, orders, and deliveries inside `/seller/dashboard`.
- **Unified Multi-Vendor Checkout**: Customers shop across multiple stores in one cart (`/cart`, `/checkout`). On checkout, a single parent order automatically splits into seller-specific sub-orders (`GLB-2026-XXXX-S1`, `-S2`, ...).
- **Seller-Managed Deliveries**: The platform does not operate a central delivery fleet. Each seller arranges deliveries via Seller's Own Delivery Person, Third-Party Courier Service, or Customer Pickup.
- **International Localization**:
  - **7 Languages**: English, Sinhala, Tamil, Arabic (`dir="rtl"`), French, Spanish, German.
  - **10 Currencies**: USD, LKR, AED, EUR, GBP, AUD, CAD, INR, SAR, SGD. Seller base prices remain intact while converted estimates display dynamically, and checkout shows the actual gateway settlement currency.
  - **12 Countries**: Country-based currency/language suggestions, COD availability, and per-seller shipping zones.

## Folder Structure

- `/app` — Next.js App Router pages, dynamic store/product routes, `sitemap.ts`, `robots.ts`, `/api/health`
- `/components` — Reusable UI primitives (`ProductCard`, `ProductArtwork`, `StatusBadge`, `BarChartCard`) & layout shells (`SiteHeader`, `SiteFooter`, `DashboardShell`)
- `/features` — Modular domain views (`home`, `catalog`, `storefront`, `seller`, `admin`, `marketplace`)
- `/hooks` — `useMarketplace` hook
- `/lib` — Supabase browser/server/middleware helpers, i18n dictionaries, security/RBAC helpers, demo seed dataset
- `/types` — TypeScript domain models
- `/utils` — Currency conversion and settlement helpers
- `/supabase` — PostgreSQL schema (`001_schema.sql`), Row Level Security (`002_rls_policies.sql`), and SQL seed (`seed.sql`)
- `/styles` — Tailwind CSS v4 global theme

## Getting Started (Interactive Demo Mode)

The application runs immediately in **Interactive Demo Mode** with full `localStorage` persistence and a top-bar **Demo Role Switcher** (Customer, Seller Studio, Super Admin):

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`.

> **Demo Payment Notice**: Checkout payments (`Stripe Demo`, `PayPal Demo`, `COD Demo`, `Regional Demo`) are clearly marked **DEMO ONLY** and never process real financial cards.

## Production Setup (Supabase + Vercel + Cloudflare)

1. Create a Supabase project and run the SQL files in order:
   - `supabase/migrations/001_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/seed.sql`
2. Copy `.env.example` to `.env.local` and configure:
   - `NEXT_PUBLIC_APP_URL`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only — never expose to client code)
3. Deploy to **Vercel**, connect your custom `.com` domain, and point **Cloudflare DNS** (`CNAME` / `A` records) with SSL/TLS set to Full (Strict).
4. Configure real Stripe / PayPal merchant credentials before disabling `demo_payments_only`.
