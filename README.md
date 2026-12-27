# SLATE — Release Control for AI Film & Music

A release tracker built for **Nocturne Labs**, a fictional AI film and music studio. Track upcoming and past drops across **Gallery**, **Table**, and **Timeline** views, inspect launch readiness checklists, generate YouTube & promo kits with a live desktop/mobile preview, verify distribution links via oEmbed, and share mobile-first release pages — all with zero setup or login wall.

![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-Package_Manager-F69220?style=flat-square&logo=pnpm&logoColor=white)

- **Live Demo:** `https://your-vercel-url.vercel.app` *(replace with deployed URL)*
- **Walkthrough (Desktop + Mobile):** `https://your-recording-link` *(replace with 1–2 min video link)*

---

## What It Does

### Studio Dashboard (`/`)
- **Next Drop Spotlight**: Frames the nearest upcoming release with a GPU-composited rotating accent border beam, mechanical flip-digit countdown (`DD:HH:MM:SS`), subtle live canvas ribbon, readiness ring, inline audio preview button, and quick links to the Inspector or Public Release Page.
- **Swiss-Editorial Telemetry Ledger**: Hairline-divided metrics panel summarizing **`01 / Upcoming`** (with live Film vs. Music split), **`02 / Readiness`** (with completion fraction and a 10-segment hardware step meter), and **`03 / Released`** (highlighting the latest release).
- **Open Editorial Filter Bar**: Underline timeframe tabs (`All Slate`, `Upcoming`, `Past`) with live counts, hairline search input, uniform Format and Sort dropdowns, a monochrome-first status rail with active-pill inversion, and a 3-way view switcher:
  - **Gallery (`1`)** — 1/2/3-column responsive release cards.
  - **Table (`2`)** — Compact, scannable production slate table (auto-collapses to stacked rows on mobile).
  - **Timeline (`3`)** — Chronological monthly roadmap with a pulsing **`TODAY`** beacon separating past and upcoming drops.
- **Tactile Release Cards & Format Signatures**:
  - Spring-smoothed 3D perspective tilt with cursor-tracking specular glare (`TiltCard`, disabled on touch devices).
  - **Music releases** (`Single`, `EP`, `Album`) slide out a spinning grooved vinyl disc and accent-colored center label on desktop hover.
  - **Film releases** (`Short Film`, `Music Video`) reveal anamorphic viewfinder corner brackets and a `REC · 24FPS` reticle on desktop hover.
  - Inline audio preview play/pause button directly on every card (shared singleton player so only one track plays at a time) and inline quick-status selector.

### Slide-Over Release Inspector
- **5-Stage Status Pipeline**: One-click transitions between `Concept → In Production → Mastering → Scheduled → Released`.
- **Overview & Launch Readiness Checklist**: Toggle, add, or remove deliverables with live percentage recalculation across the entire dashboard. Reaching **100% readiness** or moving a release to **`Released`** triggers a canvas particle burst celebration.
- **YouTube & Promo Kit Generator (`POST /api/ai/release-kit`)**: Tone presets (`Cinematic`, `Hype / Teaser`, `Minimalist`, `Lo-Fi Editorial`), 5 selectable YouTube titles with mobile truncation indicators (`> 60 chars`), formatted description with chapters, 10 hashtags, 3 thumbnail directions, a 15s teaser hook, one-click copy buttons, and a **Live YouTube Desktop / Mobile Preview**. Uses server-side **Gemini** or **OpenAI** when configured and falls back seamlessly to SLATE's built-in **Studio Engine**.
- **Credits & Links**: Editable crew credits and streaming/video links with an allowlisted **`GET /api/oembed`** metadata verifier for YouTube, Vimeo, Spotify, and SoundCloud.
- **Edit Details & Cover Upload**: Inline editing for title, catalog ID, format, date, runtime, BPM/key/aspect ratio, logline, mood tags, AI pipeline stack, accent swatch, and **drag-and-drop cover upload** with automatic dominant accent-color extraction. Includes delete confirmation.

### Public Release Page (`/r/[slug]`)
- Automatically generated mobile-first fan & press page for every release in the catalog (resolving portable `?data=` share links, `localStorage` custom releases, and seeded catalog entries).
- Three media modes: **Cover Sleeve** (rotating conic frame + tilt), **Cinema Visualizer** (`<canvas>` driven by real-time Web Audio `AnalyserNode` FFT spectrum & energy), and **Trailer Embed** (shown automatically when a YouTube or Vimeo URL is attached).
- Real-time **Web Audio API ambient synth preview player** tuned to each release's musical key and BPM with 32 live FFT waveform bars, streaming links, full credits, AI pipeline colophon, and one-click portable share links.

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

### Optional Server-Side Live AI Keys

SLATE works immediately out of the box with no environment variables via its built-in **Studio Engine**. To enable live LLM generation on `POST /api/ai/release-kit`, copy `.env.example` to `.env.local` (or set the variables in your Vercel project settings):

```env
GEMINI_API_KEY=your_gemini_key
OPENAI_API_KEY=your_openai_key
```

> No client-side API key input is exposed anywhere in the UI. When a server key is configured, the route automatically applies an in-memory per-IP rate limit (`15 requests / 10 minutes`).

### Deploying to Vercel

1. Push this repository to GitHub.
2. Import the project in Vercel (Next.js and `pnpm` are auto-detected).
3. Optionally add `GEMINI_API_KEY` or `OPENAI_API_KEY` under **Project Settings → Environment Variables**.
4. Deploy.

---

## API Routes

| Route | Method | Purpose |
| --- | --- | --- |
| `/api/ai/release-kit` | `POST` | Generates a structured promo kit (5 titles, description, 10 hashtags, 3 thumbnail concepts, 15s teaser hook). Uses `GEMINI_API_KEY` / `OPENAI_API_KEY` when set (rate-limited at 15 req / 10 min per IP) and falls back cleanly to the built-in Studio Engine. |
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
│   │   ├── cinema-canvas.tsx         # Audio-reactive procedural <canvas> visualizer
│   │   ├── command-palette.tsx       # ⌘K quick navigation & actions
│   │   ├── filter-bar.tsx            # Underline tabs, selects & monochrome status rail
│   │   ├── hero-spotlight.tsx        # Next Drop Spotlight + Telemetry Ledger
│   │   ├── new-release-modal.tsx     # Release creator + drag-and-drop cover upload
│   │   ├── promo-kit-panel.tsx       # YouTube & Promo Kit UI + Desktop/Mobile preview
│   │   ├── public-release-view.tsx   # Shareable release page + Web Audio player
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
│   │   ├── studio-kit-engine.ts      # Gemini / OpenAI / Studio Engine prompt & fallback
│   │   ├── utils.ts                  # Status/format metadata, dates, readiness helpers
│   │   └── web-audio-preview.ts      # Real-time Web Audio API synth + FFT analyser
│   └── types/
│       └── release.ts                # TypeScript domain types
├── .env.example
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
- **Dual Themes**: Defined semantic CSS tokens for both **Obsidian Screening Room** (dark) and **Warm Archival Print** (light), with a zero-flash pre-paint init script and contrast-tuned status badges. Cover-art overlays and the `Cinema Visualizer` stay dark-framed in both modes so photography and light waves always pop.
- **Zero Friction & Zero Dead Ends**: No login wall or database setup is required — the live link opens straight into a populated slate with `localStorage` persistence, JSON backup, portable `?data=` share links, an automatic **Studio Engine** fallback when no server AI key is configured, and a real-time **Web Audio API** synth preview tuned to each release's key and BPM (no broken MP3 links).
- **Performance & Hydration Hygiene**: Pointer spotlights run via DOM CSS variables, `CinemaCanvas` and the 32 FFT waveform bars subscribe directly without triggering 60fps React re-renders, rotating conic borders use GPU-composited transforms, and a lightweight client-mount loading frame prevents browser-extension attributes (`fdprocessedid`) from triggering hydration overlays in dev.
- **Responsive Across All Sizes**: Hardened and visually verified across `360×800`, `390×844`, `768×1024`, and `1440×900` with `0px` horizontal overflow, `dvh`-aware drawers/modals, safe-area bottom padding, and desktop-only hover shifts so touch interactions stay crisp.

### Tools Used
- Next.js 16 (Turbopack), React 19, TypeScript 5, Tailwind CSS v4, Framer Motion, Lucide React, Web Audio API, HTML5 Canvas, and `pnpm`.
- AI coding & art tooling for rapid iteration and the 6 bespoke square cover artworks in `public/covers/`.

### What I'd Add Next
1. **Shared Team Workspaces**: Postgres/Supabase-backed multi-user workspaces with role permissions, checklist comments, and live sync.
2. **Real Media Uploads & Transcoding**: Direct upload of audio masters, stems, and 4K teaser cuts to object storage with real waveform rendering.
3. **Distribution & Publishing Integrations**: YouTube Data API draft uploads, distributor webhooks, and automatic pre-save link tracking.
4. **Post-Launch Analytics**: Retention, save-rate, and teaser-to-premiere conversion snapshots attached to each released title.
