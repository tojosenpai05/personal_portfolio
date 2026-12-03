# Personal Portfolio (Plain HTML)

## Purpose

Anan's personal portfolio site — zero-dependency rebuild in plain HTML/CSS/JS. No build step, no framework. Full feature parity with the original Next.js version.

## Run

```bash
# Open index.html directly in a browser, or serve locally:
npx serve .
```

## Key Files

| File | Purpose |
|------|---------|
| `index.html` | Homepage — hero video carousel, services, featured projects (3), workflow, CTA |
| `about.html` | About page — portrait, bio, values, experience timeline, awards, moments gallery |
| `work.html` | All work — filter grid (All / Personal / Client / Competition / Others) |
| `projects/aibin.html` | AiBin case study |
| `projects/sdas.html` | S.D.A.S case study |
| `projects/electrofuel.html` | Electrofuel.co case study |
| `projects/mediassist.html` | MediAssist AI case study |
| `css/global.css` | Editorial-poster tokens (Anton/Inter/Source Serif, paper + red), nav, footer, contact band, marquee, cards, people components (collab, snap, strip), blueprint/crop/outline-word devices |
| `css/home.css` | Homepage-specific styles |
| `css/work.css` | Work page + filter styles |
| `css/case-study.css` | All case study block styles (cs-block pattern) |
| `js/main.js` | Nav toggle, scroll reveal, mailto copy toast, lightbox, footer year (no preloader, no booking modal since the Dec 2026 redesign) |
| `js/work.js` | Filter logic + empty state |
| `js/case-study.js` | Metric bar IntersectionObserver animation |
| `js/motion.js` | GSAP 3.15.1 (jsdelivr) motion on every page; each effect only runs if its elements exist, respects reduced motion |
| `js/supabase-client.js` | Booking + contact form DB writes |
| `js/supabase-config.js` | Supabase project URL + anon key (gitignored) |
| `scripts/upload-assets.js` | Bulk push local assets → Supabase Storage + rewrite HTML src URLs |
| `vercel.json` | Security headers + deploy config |

## Asset Folders

| Folder | Contents |
|--------|---------|
| `hero/` | Old 24-clip carousel (120 MB), no longer used by any page |
| `aibin/` | AiBin product images, app screenshots, CAD renders, demo videos |
| `sdas/` | in-car-setup.jpeg, product-shot.jpeg, electronics-internals.jpeg, app-screenshot.jpeg, wiring-diagram.jpeg, lab-setup.jpeg, demo.mp4 |
| `mediassist/` | app-queue-display.jpeg, app-smartqueue.jpeg, bem-team.jpeg |
| `zeta/` | preview.png — screenshot used for work page card |
| `about/` | Portrait, biography images, moments gallery photos, videos |
| `people/` | Web-sized photos with teams, committees, friends (metadata stripped); `people/avatars/` = collaborators' GitHub avatars, stored locally because CSP blocks githubusercontent |
| `media/` | Short silent mp4 loops (+ .jpg posters) for autoplay; only play while on screen (`data-autoplay`, js/motion.js) |

## Projects on Work Page

| Project | Type | Status | File |
|---------|------|--------|------|
| AiBin | Personal | Live | `projects/aibin.html` |
| S.D.A.S | Competition | Live | `projects/sdas.html` |
| Electrofuel.co | Others | Live | `projects/electrofuel.html` |
| MediAssist AI | Competition | Live | `projects/mediassist.html` |
| ZeTa Esport | Client | Live | `projects/zeta.html` |
| LumaCam | Competition (1st Prize) | Live | `projects/lumacam.html` |
| Energy Advisor | Competition | Live | `projects/energy-advisor.html` |
| Crew Health Monitor | Competition | Live | `projects/crew-health.html` |
| WAWASAN / Bob Onboarding / JCM KIOSK SHOP | Card only | External link (JCM: no link) | images in `cards/` |

New case-study assets are local folders (`lumacam/`, `energy-advisor/`, `crew-health/`, `cards/`), served from 'self' (CSP allows it), not Supabase Storage.

## Architecture Notes

- All pages share `css/global.css` and `js/main.js`
- Case study pages follow the `cs-block` pattern — each block has `cs-block-label`, `cs-block-title`, and block-specific inner elements
- Booking modal: 4 steps (date, time, name/email/budget/message, confirm) — inserts to Supabase `bookings` table
- Contact form: inserts to Supabase `contact_messages` table
- Supabase Edge Function (`send-booking-email`) fires on DB insert via webhook — sends dual emails via Resend + creates Google Meet via Calendar API
- `scripts/upload-assets.js`: run once to push all local assets to Supabase Storage buckets and rewrite `src` URLs in HTML files

## Backend Setup (Required Before Deploy)

1. Create Supabase project — run SQL in `supabase/schema.sql`
2. Create Storage buckets: `images`, `videos`
3. Set Supabase secrets: `RESEND_API_KEY`, `OWNER_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_JSON`, `GOOGLE_CALENDAR_ID`, `GOOGLE_CALENDAR_TIMEZONE`
4. Copy `.env.example` → `.env` and fill in `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`
5. Run `node scripts/upload-assets.js` to migrate assets to Storage
6. Deploy to Vercel — `vercel.json` handles headers and routing

## Content protection & security (Dec 2026)

- All media is served from this site (`assets/`, `people/`, `media/`, …); no Supabase storage. CSP is `self`-only for img/media/connect; GSAP from jsDelivr is pinned (3.15.1) with SRI hashes, so a version bump needs new `integrity` values.
- Every served photo/video has metadata stripped (no GPS) and a `© ANANTOJO MENDAN` corner watermark. New media: process it, then run the watermark step; `.wm-done.json` records what is already marked so files are never stamped twice (it is ignored by git and Vercel).
- `js/main.js` blocks right-click save / drag-out / long-press on media and strips video download/PiP/cast. Screenshots can't be blocked; the watermark is the answer to that.
- `vercel.json`: `Cross-Origin-Resource-Policy: same-origin` stops other sites hotlinking media; media folders send `X-Robots-Tag: noindex, noimageindex, noai, noimageai`. `robots.txt` blocks AI crawlers and image search.
- `.vercelignore` keeps CLAUDE.md, *.md, supabase/, scripts/, package files and .env* off the live site (they were publicly reachable before Dec 2026).
- Captions only state what the user confirmed; group photos are posed shots only (no candids of other people).
