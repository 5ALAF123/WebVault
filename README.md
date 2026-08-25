# WebVault — Your Internet, Organized

WebVault is a premium personal internet resource management platform. Save anything useful you find online — websites, GitHub repositories, AI tools, articles, documentation, YouTube videos, tutorials and inspiration — and WebVault automatically enriches, organizes and indexes it so you can actually find it again.

> Think bookmarks + collections + instant search + automatic metadata + personal knowledge organization — without turning into a notes app or a Notion clone.

---

## Features

### Saving & enrichment
- **One-field saving** — paste a URL; everything else is optional.
- **Automatic metadata** — title, description, domain, favicon and preview image are fetched securely server-side (`POST /api/metadata`), with graceful fallbacks for blocked sites, timeouts and missing metadata.
- **Automatic type detection** — GitHub links become *GitHub Repository*, YouTube links become *YouTube Video*, docs sites become *Documentation*, AI products become *AI Tool*, and so on.
- **Notes** — attach personal notes to any resource ("use this tutorial when I start the auth system") and edit them inline from the resource details view.

### Organization
- **Collections** — folder-style grouping (icon + name + description) with live resource counts.
- **Tags** — a controlled, hash-based color system (12 fixed palette colors assigned consistently per tag name — never random rainbow chaos).
- **Favorites & Archive** — star essentials, archive without deleting, restore anytime, permanent deletion behind an explicit confirmation.
- **Three resource views** — Grid / Compact / List with a persistent view switcher (stored in `localStorage`).

### Finding
- **Command palette** — `⌘K` / `Ctrl+K` global search across titles, descriptions, domains, notes plus quick navigation, collections and actions.
- **Filtering & sorting** — by type chips, favorites, archived state, collection or tag, sortable by newest, oldest, recently opened or alphabetical.
- **Instant inline filtering** on every list page.

### Insights
- **Overview dashboard** — animated stat counters, recently added, top collections, activity timeline and a resource-type distribution donut.
- **Analytics page** — growth over time (12-week area chart), most visited domains, most used types, most opened resources and most active collections.

### Platform
- Supabase Auth: email/password + Google OAuth, forgot/reset password flows.
- Row Level Security everywhere — users can only ever touch their own rows.
- Dark mode first, light + system themes, layered surfaces, `prefers-reduced-motion` respected globally.
- Fully responsive: mobile drawer navigation, adaptive cards, viewport-aware modals.
- Skeleton loaders, empty states, toast notifications and typed error handling throughout.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router, React 19, TypeScript strict) |
| Styling | Tailwind CSS v4 with CSS-variable design tokens |
| Database | PostgreSQL via Supabase |
| Auth | Supabase Auth (`@supabase/ssr`, cookie sessions, middleware refresh) |
| Validation | Zod (+ React Hook Form on forms) |
| Animation | Framer Motion (with `MotionConfig reducedMotion="user"`) |
| Icons | Lucide React |
| Charts | Recharts |
| Command palette | cmdk |
| Accessible primitives | Radix UI (dialog, dropdown-menu, tooltip, switch, tabs) |

---

## Project structure

```
app/
  (marketing)/            Landing page
  (auth)/                 login · signup · forgot-password · reset-password
  auth/callback/          PKCE code exchange route handler
  dashboard/              Overview · resources · favorites · recent · archive
                          collections (+ [id]) · tags · analytics · settings
  api/metadata/           Server-side metadata extraction
  api/account/delete/     Account deletion (requires service role key)
  layout.tsx              Fonts, SEO metadata, providers
components/
  ui/                     Design-system primitives
  landing/                Marketing sections + animated dashboard mockup
  dashboard/              Shell, sidebar, topbar, command palette, widgets
  resources/              Cards, modal, details dialog, menus
  collections/            Collection cards + modal
  charts/                 Recharts wrappers
  auth/                   Auth shell + Google button
  providers/              Theme/toast/tooltip + VaultProvider (session/data)
hooks/                    Data hooks (resources, stats, activity, storage)
lib/
  supabase/               Browser/server/middleware clients
  metadata/               Type detection + OG scraper
  validations/            Zod schemas
types/database.ts         Hand-written row types matching the schema
supabase/migrations/      Full SQL schema (tables, RLS, triggers, indexes)
```

---

## Local development setup

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without environment variables the app still builds and runs — auth-protected screens show a friendly "Connect Supabase" guide instead of crashing.

---

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the entire contents of [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql). It creates:
   - Tables: `profiles`, `resources`, `tags`, `resource_tags`, `collections`, `collection_resources`, `resource_views`
   - Foreign keys with `on delete cascade`, check constraints and unique constraints
   - Performance indexes incl. trigram (pg_trgm) GIN indexes for fast `ILIKE` search
   - `updated_at` trigger functions
   - A `security definer` trigger that auto-creates a profile (with unique username) for every new auth user
   - **Row Level Security policies** on every table (ownership enforced via `auth.uid()`)
   - The public `avatars` storage bucket + storage policies scoped to each user's folder
3. Enable **Google OAuth**: Authentication → Providers → Google, and add your credentials. Also add `http://localhost:3000/auth/callback` (and your production URL) to the redirect allow-list.
4. Optional: configure email templates under Authentication → Emails.

No fake/demo data is ever inserted into your real database — the landing page uses static demo resources only.

---

## Environment variables

Copy `.env.example` to `.env.local`:

```bash
# Public (safe in the browser)
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Server-only — never expose to the client
SUPABASE_SERVICE_ROLE_KEY=...   # optional; enables Settings → Delete account
```

The service role key is used exclusively inside the server-only `/api/account/delete` route to call `auth.admin.deleteUser`. If it's absent, account deletion returns a clear explanation instead of failing silently.

---

## Vercel deployment

1. Push the repo to GitHub/GitLab and import it in Vercel (framework preset: **Next.js** — no custom settings needed).
2. Add the environment variables above in **Project → Settings → Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL` (public)
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only)
3. In Supabase → Authentication → URL Configuration, set the production site URL and add `<your-domain>/auth/callback` to redirect URLs.
4. Deploy. Verify locally before pushing:

```bash
npm run build
```

---

## Architecture overview

- **Session handling** — `middleware.ts` calls Supabase's `getUser()` on every matched request, rotating cookies and gating `/dashboard` + `/reset-password`. Unauthenticated dashboard hits are redirected to `/login?redirect=…`; authenticated users are bounced away from auth pages.
- **Client data layer** — the dashboard is an SPA-style client app for speed. `VaultProvider` owns session/profile/collections/tags; `useResourceList` handles paginated, filtered queries against RLS-protected tables; mutations emit a `webvault:resources-changed` event so every open view refetches in sync.
- **Metadata pipeline** — `POST /api/metadata` validates input with Zod, fetches with an 8s timeout + byte cap, parses Open Graph/Twitter/title/favicon tags with resilient regexes, sanitizes entities, resolves relative URLs, detects the resource type and always returns a usable fallback (never throws to the UI).
- **Security** — all authorization lives in Postgres RLS; join tables validate ownership through their parents; service-role access is confined to one server route; all user input passes through Zod schemas; external metadata is sanitized before display.
- **Design system** — semantic CSS variables (`background/surface/elevated/line/fg/accent`) mapped into Tailwind v4 theme tokens, giving consistent radii, shadows and interactive states across light/dark.

---

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (type-checks + lints) |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |

---

## Screenshots

_Placeholder — add landing page, dashboard overview, command palette and analytics screenshots here._
