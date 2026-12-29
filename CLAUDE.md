# CLAUDE.md

Personal portfolio for Cayl Blasingame, electrical engineering student at Texas State University.
Full spec: `docs/spec.md`. Read it before starting any phase. This file holds the rules that apply to every session.

## Positioning
- Headline is interim (`src/config/copy.ts`); Cayl is rewriting it. Do not claim hardware builds the Work page does not show.
- Primary audience: semiconductor fab, process, and test recruiters (Austin corridor). Frame work around process, measurement, yield.
- Credibility: Texas State EE, Eagle Scout (Troop 333), high school salutatorian, full-ride scholarship at UT Tyler (not Texas State).

## Design direction: quiet drawing sheet, dark-first
- Drafting-film dark by default, vellum light by toggle. Tokens and principles live in `docs/spec.md` §4.
- One title block per page, in the footer. No frame, zone marks, header strip or background grid.
- Navigation is the index ring (spec §6). The home picture is Cayl's own DRAM die, at five magnifications, and it can be measured.
- Websites are always listed after engineering and software work.
- Red (`--acc`) marks the index, active state, measurements, live current and redlines. Never decoration.
- Fonts: IBM Plex Sans Condensed (display), IBM Plex Sans (body), IBM Plex Mono (measured values). Self-hosted.
- Reference prototype: https://claude.ai/artifact/NbRzXeM63KsU8USzcMiHKC

## Hard rules: do not make it look AI-generated
- No gradients, glow, glassmorphism, blurred blobs, particles, typing effects, cursor trails.
- No emoji, no icon-in-rounded-square grids, no bento grids, no skill bars, no logo clouds, no "10+ projects" stat rows.
- No centered hero with a pill badge and two buttons. Layout is left-aligned and grid-based.
- No Inter, Geist, Space Grotesk, or Poppins. No default `rounded-lg` on everything; the sheet uses square corners.
- No fade-up-on-scroll applied to every element. Motion must carry information (see spec §6).
- Structure must be true: section numbers, sheet numbers, and revision letters encode real order, never decoration.

## Content rules
- Cayl writes all prose. Claude may draft structure and placeholders in `[brackets]`, never final bio or case-study copy.
- Banned phrases: "passionate", "crafting", "turning ideas into reality", "Hi, I'm", "journey", "leverage". Few em dashes.
- Use concrete nouns, part numbers, dates, measured numbers.
- Only render work with `status: shipped | active`. No "coming soon", no planned projects, no empty sections.
  Shelved ideas live in `docs/spec.md` §10 Backlog, not on the site.
- Every case study has a "Decisions" section in Cayl's words and states plainly where the work was AI-assisted.
- Every image has alt text. Photos are real (headshot, bench, projects). No stock, no generated images.

## Engineering rules
- Stack: Astro (latest) + Tailwind v4 via `@tailwindcss/vite` (tokens in CSS `@theme`) + MDX content collections
  (`src/content.config.ts`, `glob()` loader). Deployed on Vercel via Git integration. Package manager: pnpm.
- Single sources of truth; everything else derives from them:
  - `src/config/site.ts`: site URL, name, contact links.
  - `src/config/nav.ts`: pages, which drive ring detents and DWG numbers. `draft: true` keeps a page out of production.
  - `src/config/taxonomy.ts`: work categories, which drive category links and `/work/[category]` routes.
  - `src/config/copy.ts`: headline and other copy that belongs to no single project.
- New project = new folder `src/content/projects/<slug>/index.mdx` with co-located images. No other edits needed.
- Unfinished things go behind `showDrafts` (`src/config/stage.ts`): visible in dev and on previews, never in production.
- Share pictures (`/og/…`) are drawn at build time from the same config; a project's `cover` appears on its own.
- New resource = new file `src/content/resources/<slug>.yaml`. Add `links.appStore` once an app is live there.
- Each page's "Updated" date and case-study revision rows come from git (`git log -1 --format=%cs -- <file>`) at build time.
- Budgets: ≤60 KB JS gzipped initial per page, ≤100 KB total. Lighthouse mobile: Performance ≥90,
  Accessibility / Best Practices / SEO = 100. WCAG AA contrast in both themes.
- Every page must read correctly with JS off and with `prefers-reduced-motion: reduce`. The index ring is
  progressive enhancement over a plain `<nav><ul><a>`.

## Commands
- `pnpm chess <username>` refreshes `src/data/chess.json`; `scripts/pi-bench.sh` (run on the Pi) prints `src/data/pi.json`.
- `pnpm dev` / `pnpm build` / `pnpm preview`
- `pnpm astro check` must pass before every commit.

## Workflow
- One roadmap phase per session (spec §11). Commit at the end of each phase with the phase name in the message.
- Update `docs/spec.md` when a decision changes; keep this file short.
