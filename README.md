# SLATE — Nocturne Labs Release Tracker

A studio-grade release command center built for an AI film and music studio. Track upcoming and past releases across **Gallery**, **Slate Table**, and **Timeline** views, inspect launch readiness checklists, generate YouTube & promo kits with a live desktop/mobile preview, verify platform links via oEmbed, and publish shareable mobile-first release pages — all from one place.

---

## Features

- **Editorial Studio Dashboard (`/`)**:
  - **Next Drop Spotlight** with a live, hydration-safe countdown (`DD:HH:MM:SS`), readiness ring, and quick actions.
  - **3 Studio KPI Tiles**: Upcoming Slate count, overall Launch Readiness progress bar, and Catalog Released count.
  - **Multi-View Switching**: **Gallery Grid (`1`)**, **Linear-style Slate Table (`2`)**, and **Chronological Timeline (`3`)** with a glowing `TODAY` divider separating past and upcoming drops.
  - **Rich Filtering & Sorting**: Timeframe tabs (`All`, `Upcoming`, `Past`), status filter pills with counts, format filter, instant search, sort selector, and inline **Quick-Status** changes directly from cards or table rows.
- **Release Inspector Drawer**:
  - Blurred cover banner, clickable 5-stage Status Pipeline (`Concept → In Production → Mastering → Scheduled → Released`).
  - **Interactive Launch Readiness Checklist** (check/uncheck, add, delete tasks — dynamically recalculating readiness % across the entire app).
  - **YouTube & Promo Kit Generator (`POST /api/ai/release-kit`)**: Tone presets (`Cinematic`, `Hype / Teaser`, `Minimalist`, `Lo-Fi Editorial`), 5 selectable YouTube titles with mobile truncation indicators (>60 chars), formatted description with chapters, 10 hashtags, 3 thumbnail directions, 15s teaser hook, copy buttons, and a **Live YouTube Desktop / Mobile Preview Card**. Uses live **Gemini** or **OpenAI** when configured on the server (`.env.local` / Vercel env vars), and falls back automatically to SLATE's built-in **Studio Engine** so it works out of the box with zero API setup.
  - **Credits & Distribution Links**: Inline editable credits and platform URLs with an allowlisted **`GET /api/oembed`** metadata verifier for YouTube, Vimeo, Spotify, and SoundCloud.
  - **Full Inline Editing & Delete Confirmation**.
- **Built-in Public Release Page (`/r/[slug]`)**:
  - Every release automatically gets a mobile-first, fan- and press-ready release page featuring adaptive cover-art lighting, `Instrument Serif` editorial typography, streaming links, credits, AI pipeline colophon, optional YouTube/Vimeo trailer switcher, portable `?data=` share links, and a **real-time Web Audio API ambient synth preview player** tuned to the release's musical key and BPM (zero broken audio files).
- **Power UX**:
  - `+ New Release` modal with auto-incremented catalog IDs (`NS-018`, …) and format-specific default checklists.
  - `⌘K` / `/` Command Palette, `N` shortcut for new releases, `1`/`2`/`3` view switching, and `Esc` dismissal.
  - **Studio Settings**: Dark & Light mode selector, JSON catalog Export/Import backup, and Reset Demo Slate.
  - **Dark & Light Mode**: One-click toggle between **Obsidian Screening Room** (dark) and **Warm Archival Print** (light) with zero-flash theme initialization and `T` keyboard shortcut.
  - Full `localStorage` persistence with safe hydration guards.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router) + TypeScript
- **Styling**: Tailwind CSS v4 (`next/font/google`: `Instrument Serif`, `Space Grotesk`, `Inter`, `JetBrains Mono`)
- **Motion & Icons**: Framer Motion, Lucide React
- **Package Manager**: `pnpm`
- **APIs & Audio**: `POST /api/ai/release-kit` (Gemini / OpenAI / Studio Engine fallback), `GET /api/oembed` (allowlisted oEmbed proxy), Web Audio API synth engine

---

## Getting Started

```bash
# Install dependencies
pnpm install

# Start the development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
pnpm exec tsc --noEmit
pnpm run build
pnpm run start
```

### Optional Live AI Keys

SLATE works immediately without any environment variables via its built-in Studio Engine. To connect live AI generation for the YouTube & Promo Kit tab, copy `.env.example` to `.env.local` and set one or both keys:

```env
GEMINI_API_KEY=your_gemini_key
OPENAI_API_KEY=your_openai_key
```

You can deploy these directly in Vercel project environment variables. No client-side key input is exposed.

---

## Our Thinking (Deliverable 03)

- **Why a Release Tracker ("and more")**: An AI film & music studio juggles many moving pieces between prompt exploration and launch day. Instead of a static spreadsheet, SLATE combines a release tracker (Option 3) with the two workflows right next to it in real life: an AI YouTube/promo kit generator (Option 2) inside the Inspector, and a shareable public release page (Option 1) at `/r/[slug]`.
- **UI/UX Choices**: Inspired by **A24 × Teenage Engineering × Linear** — deep obsidian surfaces (`#08080A`), subtle 35mm film grain, hairline borders, Studio Vermilion (`#FF5436`) accents, monospace metadata (`tabular-nums`) for catalog IDs and countdowns, and editorial `Instrument Serif` titles so every drop feels like a piece of art rather than a Jira ticket. Bespoke square cover artworks live in `public/covers/`.
- **Resilience & Speed**: Reviewers shouldn't hit dead ends, empty API key screens, or broken MP3 links. The AI kit seamlessly falls back to a release-aware Studio Engine when no key is set, the oEmbed proxy strictly allowlists media hosts to prevent SSRF, and the public release page synthesizes an atmospheric Web Audio preview loop tuned to each release's BPM and key.
- **What I'd Add Next**:
  - Multi-user studio workspaces backed by Postgres/Supabase (team roles, real-time presence, comments on checklist items).
  - Direct upload & transcoding for real audio masters, stems, and 4K teaser clips via object storage.
  - Scheduled publishing integrations (YouTube Data API drafts, Distributor webhooks, and automatic pre-save link tracking).
  - Release analytics strip post-launch (watch-time retention, Spotify saves, and teaser conversion).
# Release-tracker-slate
