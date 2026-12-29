# Portfolio site spec

Owner: Cayl Blasingame · Started 2026-10-03 · Redesigned 2026-12-28 · Reference prototype: https://claude.ai/artifact/NbRzXeM63KsU8USzcMiHKC

## 1. Goals
- Land a semiconductor fab / process / test internship or co-op. Secondary: embedded and hardware roles.
- Read as an engineer who measures and builds, and also ships software. Not as a web developer.
- Personal and hand-built: real photos, real signature, Cayl's own words. Nothing that reads as template or AI output.
- Grow with Cayl: new projects and pages slot in without redesign.

## 2. Sitemap
| Route | On the ring | Content |
|---|---|---|
| `/` | yes | Headline and lead (EN/ES/FR), links, DRAM microscope, three featured projects, websites in one line |
| `/work` | yes | All work as rows, grouped: Engineering, Software, then Websites last |
| `/work/[category]` | Work | Same rows, one category. Static route per taxonomy entry that has published work |
| `/work/[slug]` | Work | Case study (template §5). Built only when the project's MDX has a body |
| `/resources` | yes | Free tools Cayl made. Pick one, read about it, try one question |
| `/about` | yes | Facts now; headshot, 150–250 word bio and the chess control chart when they exist |
| `/resume` | draft | From `src/config/resume.ts`. Not built in production until its brackets are gone (`draft` in `src/config/nav.ts`) |
| `/colophon` | footer link | Stack, fonts, AI-assistance statement |
| `/404` | off the ring | Broken circuit the visitor repairs (§6) |
| `/log` | later | Dated lab-log entries. Route is generated only once the first entry exists |

Contact (email, GitHub, LinkedIn) lives in every sheet's footer. No phone number, no address. `mailto:` only, no form.
Not on the site until Cayl says so: cyberdeck, 3D print farm.

## 3. Content model (`src/content.config.ts`)
```ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { CATEGORY_KEYS } from './config/taxonomy';

const projects = defineCollection({
  loader: glob({ pattern: '**/index.mdx', base: './src/content/projects' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    summary: z.string().max(140),
    category: z.enum(CATEGORY_KEYS),          // engineering | software | web
    status: z.enum(['shipped', 'active']),    // nothing else renders, by design
    role: z.string(),
    stack: z.array(z.string()),
    started: z.coerce.date(),
    ended: z.coerce.date().optional(),
    featured: z.boolean().default(false),
    order: z.number().default(100),           // featured sort; lower first
    cover: image().optional(),
    coverAlt: z.string().optional(),
    links: z.object({ live: z.string().url().optional(), source: z.string().url().optional() }).default({}),
    revisions: z.array(z.object({ rev: z.string(), date: z.coerce.date(), note: z.string() })).default([]),
    draft: z.boolean().default(false),        // drafts excluded from production builds
  }),
});

const log = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/log' }),
  schema: z.object({ title: z.string(), date: z.coerce.date(), tags: z.array(z.string()).default([]) }),
});

export const collections = { projects, log };
```
- Resources (`src/content/resources/<slug>.yaml`): `title, summary, runsOn, tag, order, links { appStore, web, download,
  source }, sample { question, options, answer, why }, draft`. A published entry must have at least one link.
  Setting `links.appStore` changes the entry's label to "App Store" and puts "Get it on the App Store" first.
  No "coming soon" label before then.
- **Drafts** (`src/config/stage.ts`) show in `astro dev`, on Vercel previews and with `SHOW_DRAFTS=1`:
  the Resume page, `<Draft>` notes and draft resources. Never in production.
  Draft *projects* show in `astro dev` only.
- DRAM fields (`src/data/dram.ts`): image, magnification, field width, first measurement, caption. A new row adds a
  detent to the magnification ring. Images are 1536 × 1024 with the instrument bar cropped off.
- Chess (`src/data/chess.json`): written by `pnpm chess <username>` from Chess.com's public API. Rating after each rated
  game, latest run only (a break of over 90 days starts a new run); no username, opponents or results are stored. The
  chart needs 12 games.
- Pi bench (`src/data/pi.json`): printed by `scripts/pi-bench.sh <music folder>`, run on the Pi. Read-only; prints no
  host names, addresses or song names. Replaced the listening chart, which could have shown when Cayl is home.
- Copy that belongs to no single project lives in `src/config/copy.ts`. Current wording is interim; Cayl rewrites it.
- Taxonomy (`src/config/taxonomy.ts`): `{ engineering, software, web }`, in display order. Websites always come last.
  Adding a category = one line; groups, links and routes pick it up.
- A project with `resource: <id>` and no body links to that entry on Resources instead of repeating it.
- Nav (`src/config/nav.ts`): ordered list of `{ key, label, href, place, draft }`. DWG = `CB-00n` by order.
  Case studies get DWG `CB-002-A`, `-B`, ... in order.
- A project without an MDX body still appears as a row and links straight to its live site or source.
- Eagle Scout project and leadership go on `/resume`, not in `/work`, unless written up as a full case study.

## 4. Design system
### Principles (2026-12-28 redesign)
- The first version had more drafting furniture than content. Now each page has one quiet title block, in the footer.
- Three line weights: `--ink` for what matters, `--line` for structure, `--hair` for separators. No frame, zone marks,
  header strip or background grid.
- Drafting devices appear where they carry information: a dimension line gives the real field width of the micrograph.

### Tokens (Tailwind v4 `@theme` + CSS custom properties)
| Token | Dark (default, drafting film) | Light (vellum) | Use |
|---|---|---|---|
| `--paper` | `#0F1A26` | `#EEF0ED` | Ground |
| `--lift` | `#152433` | `#F8F9F7` | Panels |
| `--ink` | `#E3EBF2` | `#14181C` | Text, main linework |
| `--pm` | `#93A4B3` | `#505A61` | Secondary text |
| `--line` | `#3A4E62` | `#99A3A6` | Structure, control borders |
| `--hair` | `#223446` | `#CDD3CF` | Separators |
| `--acc` | `#FF7A66` | `#B8241A` | Index mark, active state, measurements, live current, redlines |
- Theme: dark unless the visitor picks light (stored in `localStorage`, applied by a tiny inline head script before paint).
  Verify every pair meets WCAG AA in both themes.

### Type
- Display: IBM Plex Sans Condensed 500. Body: IBM Plex Sans 400/500. Mono (IBM Plex Mono 400) for measured values only.
- Body 17 px, h1 up to 84 px. Sentence case; no tracked capitals. Body measure ≤68ch. `text-wrap: balance` on headings.
- Never name a class after a Tailwind utility (`ring`, `border`, `container`): the utility's styles are added to it.

### Components
`SheetLayout`, `IndexRing`, `SiteFooter`, `ThemeToggle`, `PageHead`, `Draft`, `LanguageLine`, `Microscope`, `LineGauge`,
`ElementMap`, `WorkRows`, `CategoryLinks`, `ResourceBrowser`, `Facts`, `ControlChart`, `LinkBudget`, `JumperBench`,
`Redline` (revision-triangle note). Both rings share the spring and detent feel in `src/scripts/spring.ts`.
Interactive ones are custom elements, so they start again by themselves after a client-side navigation.

## 5. Case-study template (`/work/[slug]`)
1. Back link to Work · Detail letter · category · title · one-line summary.
2. Fields table: Role, Stack, Status, Started/Ended, Links.
3. Sections, numbered: 1 Problem · 2 System (numbered figure: diagram exported from KiCad or draw.io as SVG) ·
   3 Decisions (D1, D2, ... each "chose X over Y because"; one entry states where AI assistance was used) ·
   4 Outcome (measured numbers only) · 5 Redlines ("what I'd change", in red) · 6 Revisions (table from frontmatter + git).
4. Screenshots and photos as numbered figures with captions.

## 6. Navigation, motion and personal touches
### Index ring
- A large ring, mostly off-screen, with one detent per page. Turning it brings a page under a fixed red index mark.
  Desktop: left edge, 200 px rail. Phone (<800 px): bottom bar.
- Turn it by click, drag, flick or scroll wheel. Keyboard: Tab and arrows turn it, Enter opens the page.
- While dragging, movement is slow near a detent and quick between them; phones that support it vibrate at each detent.
- At rest it shows reading progress, creeping toward the next page as the current one scrolls.
- Pages off the ring (404, colophon) leave it between detents.
- Geometry is CSS (`sin()`/`cos()`) driven by one custom property, `--pos`. A ~20-line critically damped spring moves it.
- Underlying markup is `<nav><ul><li><a>`; without JS it is a plain row of links. Persists with `transition:persist`.

### Sheet change
- View Transitions. The page moves the way the ring turns: vertically on desktop, sideways on a phone.

### Microscope
- Five backscatter fields, 1,000× to 35,000×, on a magnification ring. The ring is a logarithmic scale like a slide
  rule's. Between two fields both are drawn at the same µm per pixel, so the inset shows their true relative size.
- Fields are different sites on the die, and the project page says so. 6,500×, 25,000× and 120,000× exist but have no image here yet.
- Every measurement is a real distance: click two points, drag a line, or move either end (arrow keys; Shift for fine
  steps). A loupe follows the mouse. The first line at 5,000× and at 35,000× both show the array pitch.
- The other fields load when someone first reaches for the ring.

### Line-width challenge
- Three unmarked squares of the 20,000× frame, turned 23.5° so each line stands upright. The visitor sets two jaws; the
  value stays hidden until the reading is taken, then it is compared with the instrument's reading on the same line.
- Round one gives the average difference. From round two it also gives repeatability (pooled 1σ), as a gauge study does.
- Half-maximum edges on the three squares give 866, 1,010 and 863 nm; the instrument read 860.2, 1,011 and 887.5 nm.

### Element maps and the probe
- EDS phase, W, P and Be maps laid over the 1,000× image. The two are separate scans, so the map was fitted to the image
  from 41 local patches (median error 0.10 µm, tilt 0.1°). Constants: `EDS` in `src/data/dram.ts`.
- Probe: click, drag or arrow keys name the phase at a point; everything else dims. Or pick a material and see where it is.
  The phase of each point is `src/data/dram-phases.ts` (384 × 256 cells, 4 KB, loaded on first use), read from the hue of
  the instrument's phase map. Its areas are within 0.5 points of the instrument's.
- Compositions are phase averages and the page says so. Nothing implies a spectrum at the clicked point.
- Layers are radio buttons and CSS; compositions are HTML. Both work without JS.

### Control chart
- Individuals and moving-range chart: limits are mean ± 2.66 × the average moving range of the first 10 games. A point is
  flagged beyond a limit or as the eighth in a row on one side. Ratings drift by nature, so a flag means "the level has moved".

### Drafting grid
- G, or the drawing number in the footer, shows 5 mm squares, heavier every 25 mm. The Colophon can switch the letter off
  (WCAG 2.1.4). This is the only place a grid appears.

### Share pictures
- `/og/<page>.jpg`, 1200 × 630, drawn at build time by `src/lib/card.ts` from the same config as the pages. The index ring
  is turned to the shared page; a project with a `cover` shows it behind the rim. New pages and projects get one by themselves.
- Text is IBM Plex outlines (`opentype.js`, build only), because the build machine has no fonts.

### Paper
- Every page prints black on white without navigation. Resume prints as one US Letter sheet with border, zone marks and
  title block; that is the one place those belong.

### 404: broken circuit
- 5 V, 330 Ω, LED, milliammeter, and a loose lead simulated as a wire that swings, pulls taut and can be thrown.
- It snaps in at 36 units and lets go at 64, so a seated plug resists. Upper pad: 9.1 mA and the LED lights.
  Lower pad skips the LED: 15.2 mA. "Plug it in" does the same by keyboard, and the link home always works.

### Limits
- No animation library, glow, blur or sound. `prefers-reduced-motion: reduce` removes animation and keeps every function.

## 7. SEO, sharing, analytics
- `@astrojs/sitemap`, `robots.txt`, canonical URLs on the custom domain.
- JSON-LD `Person` (name, alumniOf/affiliation Texas State, sameAs GitHub/LinkedIn) on Index and About.
- Per-page OG images generated at build (Satori + resvg) in the title-block style.
- Vercel Web Analytics (free tier).

## 8. Hosting and domain
- Status (2026-10-04): domain `caylblasingame.tech` (GitHub Student Pack, .TECH registry; renews ~$50/yr after year one).
  Apex is canonical; `www` redirects to apex. Vercel Authentication applies to preview deployments only.
- Vercel env `VERCEL_DEEP_CLONE=true` so build-time `git log` dates are per-file, not the clone date.
- Vercel Git integration: production on the default branch, preview deploys per branch.
- Domain: GitHub Student Developer Pack free domain. Before claiming, check the current Pack offers and renewal price
  (as of 2026: `.me` via Namecheap renews ~$20/yr; `.tech` ~$50/yr). Set a renewal reminder 11 months out.
- Add the apex in Vercel → set the registrar's A/CNAME records → redirect `www` to apex.
- Projects on `*.vercel.app` get subdomains: add `app.<domain>` to that Vercel project, CNAME to `cname.vercel-dns.com`.
- Site URL lives only in `src/config/site.ts` and `astro.config.mjs` `site`.

## 9. Assets from Cayl
- Headshot: natural light, plain background, shoulders up, 4:5 crop, ≥1600 px tall.
- Bench / project photos: breadboards, MCU builds, soldering, meter or scope screens, finished parts. Landscape 3:2.
- Signature: black ink on white paper, scanned at 600 dpi; converted to a single-path SVG.
- Print farm (still needed): wide shot of the farm, a printer mid-job, a failed print, the job log or dashboard.
- Resume PDF: `public/resume.pdf`, same content as `/resume`.

## 10. Backlog (not on the site until started)
- I-V curve tracer: MCU-driven parametric tester for diodes/BJTs/MOSFETs with a web plot UI.
- Print farm SPC: per-job yield, failure Pareto, control charts, Cpk on measured dimensions.
- Automated test fixture: small PCB plus pogo-pin fixture with go/no-go reporting.
- `/log` lab-log entries.

## 11. Roadmap
| Phase | Scope | Done when |
|---|---|---|
| 1 Scaffold (Astro 7.3) | Astro + Tailwind v4 + MDX, tokens, `SheetLayout`, header strip, title block, dial nav, empty pages, theme toggle, Vercel project, domain | Live domain serves the empty sheets over HTTPS; `astro check` clean |
| 2 Redesign | Quiet sheet, index ring, DRAM home page, Resources, circuit 404, language line | Cayl signs off the look on the preview |
| 2b Features | Magnification ring, line-width challenge, element maps and probe, share pictures, control chart, Pi link budget, resume sheet, grid | Cayl signs off function on the preview |
| 3 Content | Final links, real chess and Pi data; Cayl writes headline, project copy, bio; headshot; DRAM case study; resume | No interim wording left in `src/config/copy.ts` |
| 4 Polish | OG images, JSON-LD, analytics, responsive and accessibility QA | Lighthouse targets met on mobile; keyboard-only and screen-reader pass |
| 5 Launch | URL on LinkedIn, GitHub profile README, resume header, email signature | Links live |

**Text sheet** (phase 3): https://claude.ai/artifact/T9myd4hM4YdYf6y8antd1V, private to Cayl. Every line of text on the
site, one box each. Edits are in its database, collection `text`, one document per box: `text` (new wording), `was` (what
the site said), `src` (file to change). Same `text` and `was` means keep it; an empty `text` means take the line out.
Boxes with `|` or line breaks are tables and lists. Notes are in the document `note`.
