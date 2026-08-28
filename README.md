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
