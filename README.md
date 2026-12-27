# SLATE — Release Control for AI Film & Music

A release tracker built for **Nocturne Labs**, a fictional AI film and music studio. Track upcoming and past drops across **Gallery**, **Table**, and **Timeline** views, inspect launch readiness checklists, generate YouTube & promo kits with a live desktop/mobile preview, verify distribution links via oEmbed, and share mobile-first release pages — all with zero setup or login wall.

![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-Package_Manager-F69220?style=flat-square&logo=pnpm&logoColor=white)

- **Live Demo:** [https://release-tracker-slate.vercel.app/](https://release-tracker-slate.vercel.app/)
- **Walkthrough (Desktop + Mobile):** `https://your-recording-link` *(replace with 1–2 min video link)*

---

## What It Does

### Studio Dashboard (`/`)
- **Next Drop Spotlight**: Frames the nearest upcoming release with a GPU-composited rotating accent border beam, mechanical flip-digit countdown (`DD:HH:MM:SS`), readiness ring, and quick links to the Inspector or Public Release Page.
- **Swiss-Editorial Telemetry Ledger**: Hairline-divided metrics panel summarizing **`01 / Upcoming`** (with live Film vs. Music split), **`02 / Readiness`** (with completion fraction and a 10-segment hardware step meter), and **`03 / Released`** (highlighting the latest release).
- **Open Editorial Filter Bar**: Underline timeframe tabs (`All Slate`, `Upcoming`, `Past`) with live counts, hairline search input, uniform Format and Sort dropdowns, a monochrome-first status rail with active-pill inversion, and a 3-way view switcher:
  - **Gallery (`1`)** — 1/2/3-column responsive release cards.
  - **Table (`2`)** — Compact, scannable production slate table (auto-collapses to stacked rows on mobile).
  - **Timeline (`3`)** — Chronological monthly roadmap with a pulsing **`TODAY`** beacon separating past and upcoming drops.
- **Tactile Release Cards & Format Signatures**:
  - Spring-smoothed 3D perspective tilt with cursor-tracking specular glare (`TiltCard`, disabled on touch devices).
  - **Music releases** (`Single`, `EP`, `Album`) slide out a spinning grooved vinyl disc and accent-colored center label on desktop hover.
  - **Film releases** (`Short Film`, `Music Video`) reveal anamorphic viewfinder corner brackets and a `REC · 24FPS` reticle on desktop hover.
  - Inline quick-status selector and direct link to each release's Public Release Page.

### Slide-Over Release Inspector
- **5-Stage Status Pipeline**: One-click transitions between `Concept → In Production → Mastering → Scheduled → Released`.
- **Overview & Launch Readiness Checklist**: Toggle, add, or remove deliverables with live percentage recalculation across the entire dashboard. Reaching **100% readiness** or moving a release to **`Released`** triggers a canvas particle burst celebration.
- **YouTube & Promo Kit Generator (`POST /api/ai/release-kit`)**: Tone presets (`Cinematic`, `Hype / Teaser`, `Minimalist`, `Lo-Fi Editorial`), 5 selectable YouTube titles with mobile truncation indicators (`> 60 chars`), formatted description with chapters, 10 hashtags, 3 thumbnail directions, a 15s teaser hook, one-click copy buttons, and a **Live YouTube Desktop / Mobile Preview**. Powered entirely by SLATE's built-in **Studio Engine** with zero API keys required.
- **Credits & Links**: Editable crew credits and streaming/video links with an allowlisted **`GET /api/oembed`** metadata verifier for YouTube, Vimeo, Spotify, and SoundCloud.
- **Edit Details & Cover Upload**: Inline editing for title, catalog ID, format, date, runtime, BPM/key/aspect ratio, logline, mood tags, AI pipeline stack, accent swatch, and **drag-and-drop cover upload** with automatic dominant accent-color extraction. Includes delete confirmation.

### Public Release Page (`/r/[slug]`)
- Automatically generated mobile-first fan & press page for every release in the catalog (resolving portable `?data=` share links, `localStorage` custom releases, and seeded catalog entries).
- Displays the framed **Cover Art** (with optional **Trailer Embed** switcher only when a real YouTube or Vimeo link is attached), live premiere countdown, clean release specs (format, runtime, aspect/key/BPM), streaming links, full credits, AI pipeline colophon, and one-click portable share links.

### Dark & Light Mode + Power UX
- **Dual Themes with Zero Flash**: Toggle between **Obsidian Screening Room** (dark, `#09090B`) and **Warm Archival Print** (light, `#F6F4EF`) from the header, Studio Settings, Public Release Page, or the `T` shortcut. An inline pre-paint script in `layout.tsx` prevents flash of wrong theme on reload.
- **`+ New Release` Modal**: Auto-incremented catalog IDs (`NS-018`, …), format-specific default checklists (film vs. music), drag-and-drop cover upload with auto accent detection, and 6 bespoke studio cover presets.
- **`⌘K` Command Palette**: Jump to any release, switch views, toggle theme, or create a release without touching the mouse.
- **Backup & Persistence**: Full `localStorage` persistence with safe JSON **Export / Import** and **Reset Demo Slate** inside **Studio Settings**, plus automatic cleanup of legacy placeholder links on load.

---

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `⌘K` / `Ctrl+K` or `/` | Open Command Palette |
| `N` | Open New Release modal |
| `T` | Toggle Dark / Light Mode |
| `1` | Switch to Gallery view |
| `2` | Switch to Table view |
| `3` | Switch to Timeline view |
| `Esc` | Close active modal, palette, or inspector drawer |

---

## Getting Started

### Prerequisites
- **Node.js** 20+
- **pnpm** (`npm install -g pnpm` if not installed)

### Local Development

```bash
git clone <your-repo-url>
cd slate-studio
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Typecheck & Production Build

```bash
pnpm exec tsc --noEmit
pnpm run build
pnpm run start
```

### Zero Environment Variables

SLATE works immediately out of the box with no `.env.local` file and no external API keys required — locally or on Vercel. Promo kits run deterministically via the built-in **Studio Engine** on `POST /api/ai/release-kit`, and oEmbed link verification uses public endpoints on `GET /api/oembed`.

### Deploying to Vercel

1. Push this repository to GitHub.
2. Import the project in Vercel (Next.js and `pnpm` are auto-detected).
3. Deploy — no environment variables needed.

---

## API Routes

| Route | Method | Purpose |
| --- | --- | --- |
| `/api/ai/release-kit` | `POST` | Generates a structured promo kit (5 titles, description, 10 hashtags, 3 thumbnail concepts, 15s teaser hook) via SLATE's built-in Studio Engine — no API keys required. |
| `/api/oembed` | `GET` | Fetches oEmbed metadata (`?url=...`) with a 6s timeout. Strictly allowlists `youtube.com`, `youtu.be`, `vimeo.com`, `open.spotify.com`, and `soundcloud.com` hosts to prevent SSRF. |

---

## Project Structure

```text
slate-studio/
├── public/
│   └── covers/                       # 6 bespoke 1:1 studio cover artworks (.jpg)
│       ├── echoes-of-kyoto.jpg
│       ├── glass-lullaby.jpg
│       ├── night-architecture.jpg
│       ├── solar-drift.jpg
│       ├── static-bloom.jpg
│       └── velvet-horizon.jpg
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── ai/release-kit/route.ts
│   │   │   └── oembed/route.ts
│   │   ├── r/[slug]/page.tsx         # Mobile-first Public Release Page route
│   │   ├── globals.css               # Theme tokens, Tailwind v4 rules, GPU animations
│   │   ├── layout.tsx                # Fonts & zero-flash theme init script
│   │   └── page.tsx                  # Dashboard entry
│   ├── components/
│   │   ├── ui/
│   │   │   ├── ambient-stage.tsx     # Reactive key light, dot grid & pointer spotlight
│   │   │   ├── celebration-burst.tsx # Canvas particle burst (100% ready / Released)
│   │   │   ├── readiness-ring.tsx    # SVG launch readiness indicator
│   │   │   ├── rolling-number.tsx    # Animated KPI counter & flip countdown digits
│   │   │   ├── status-badge.tsx      # Dual-theme Status & Format badges
│   │   │   ├── tilt-card.tsx         # Spring-smoothed 3D perspective tilt + glare
│   │   │   └── toast-container.tsx   # Toast notification stack
│   │   ├── command-palette.tsx       # ⌘K quick navigation & actions
│   │   ├── filter-bar.tsx            # Underline tabs, selects & monochrome status rail
│   │   ├── hero-spotlight.tsx        # Next Drop Spotlight + Telemetry Ledger
│   │   ├── new-release-modal.tsx     # Release creator + drag-and-drop cover upload
│   │   ├── promo-kit-panel.tsx       # YouTube & Promo Kit UI + Desktop/Mobile preview
│   │   ├── public-release-view.tsx   # Shareable release page & optional trailer embed
│   │   ├── release-grid.tsx          # Gallery view with vinyl & viewfinder hover states
│   │   ├── release-inspector.tsx     # Slide-over drawer (Checklist, Promo, Links, Edit)
│   │   ├── release-table.tsx         # Production slate table / compact mobile list
│   │   ├── release-timeline.tsx      # Monthly roadmap with pulsing TODAY beacon
│   │   ├── settings-modal.tsx        # Theme switcher, JSON backup & reset
│   │   ├── studio-dashboard.tsx      # Main client orchestrator & keyboard shortcuts
│   │   └── studio-header.tsx         # Header bar with ⌘K, theme toggle & New Release
│   ├── hooks/
│   │   ├── use-countdown.ts          # Hydration-safe 1s countdown hook
│   │   ├── use-releases.ts           # localStorage-backed release CRUD state
│   │   └── use-theme.ts              # Synced Dark / Light mode hook
│   ├── lib/
│   │   ├── color-extract.ts          # Client-side image resize & dominant accent picker
│   │   ├── seed-data.ts              # 6 Nocturne Labs seeded releases & presets
│   │   ├── storage.ts                # Persistence, validation, sanitizer & share encoder
│   │   ├── studio-kit-engine.ts      # Built-in Studio Engine promo kit generator
│   │   └── utils.ts                  # Status/format metadata, dates, readiness helpers
│   └── types/
│       └── release.ts                # TypeScript domain types
├── next.config.ts                    # @tailwindcss/turbopack & image settings
├── package.json
└── pnpm-lock.yaml
```

---

## Our Thinking (Deliverable 03)

### How It Was Built
I built **SLATE** as a Next.js 16 (App Router) + TypeScript application styled with Tailwind CSS v4 and Framer Motion, managed with `pnpm`. Rather than picking a bare tracker, I centered the app on the **Release Tracker** brief (upcoming/past slate, filters, statuses, multiple views) and connected the two studio workflows immediately beside it: a **YouTube & Promo Kit** generator inside the Inspector and a mobile-first **Public Release Page** at `/r/[slug]`.

### UI / UX Choices
- **Editorial Craft Over Generic SaaS**: Early drafts felt too close to standard AI-generated dashboard templates (glowing icon boxes, rainbow progress bars, boxed filter chrome). I redesigned the metrics into a single hairline-divided **Telemetry Ledger** with a 10-segment hardware step meter, replaced the filter box with open **underline tabs** and a **monochrome-first status rail**, and paired `Instrument Serif` titles with `JetBrains Mono` tabular metadata (`NS-014`, `DD:HH:MM:SS`, runtime).
- **Dual Themes**: Defined semantic CSS tokens for both **Obsidian Screening Room** (dark) and **Warm Archival Print** (light), with a zero-flash pre-paint init script and contrast-tuned status badges. Cover-art overlays stay dark-framed in both modes so photography always stays legible.
- **Zero Friction & Zero Fake Media**: No login wall, database setup, `.env.local` file, or API keys are required — the live link opens straight into a populated slate with `localStorage` persistence, JSON backup, portable `?data=` share links, and a built-in **Studio Engine** for promo kits. Trailer embeds only appear when a real YouTube or Vimeo link is attached — keeping the tracker honest and free of fake audio players.
- **Performance & Hydration Hygiene**: Pointer spotlights run via DOM CSS variables, rotating conic borders use GPU-composited transforms, and a lightweight client-mount loading frame prevents browser-extension attributes (`fdprocessedid`) from triggering hydration overlays in dev.
- **Responsive Across All Sizes**: Hardened and visually verified across `360×800`, `390×844`, `768×1024`, and `1440×900` with `0px` horizontal overflow, `dvh`-aware drawers/modals, safe-area bottom padding, and desktop-only hover shifts so touch interactions stay crisp.

### Tools Used
- Next.js 16 (Turbopack), React 19, TypeScript 5, Tailwind CSS v4, Framer Motion, Lucide React, HTML5 Canvas, and `pnpm`.
- AI coding & art tooling for rapid iteration and the 6 bespoke square cover artworks in `public/covers/`.

### What I'd Add Next
1. **Shared Team Workspaces**: Postgres/Supabase-backed multi-user workspaces with role permissions, checklist comments, and live sync.
2. **Real Media Uploads & Transcoding**: Direct upload of audio masters, stems, and 4K teaser cuts to object storage with real waveform rendering.
3. **Distribution & Publishing Integrations**: YouTube Data API draft uploads, distributor webhooks, and automatic pre-save link tracking.
4. **Post-Launch Analytics**: Retention, save-rate, and teaser-to-premiere conversion snapshots attached to each released title.
