# alug — Project Rules

> Loaded ONLY in alug sessions. Stacks with global CLAUDE.md.

## Stack
Static HTML/CSS/JS site. No build step. Google Fonts CDN. GitHub Pages hosting. Two active branches: `coming-soon` (live) and `main` (full site, not yet deployed).

## Invariants (break these → break the project)
- **"alug" is always lowercase** — in headings, alt text, titles, filenames, everywhere. LOCKED decision.
- **a1u9 wordmark uses the locked v3 CSS recipe** — do NOT alter the font-variation-settings or letter-spacing. Read it before touching.
- **`new Date()` is the time source** — never hardcode timezone logic; the browser OS timezone is correct automatically.
- **Watch hands must be drawn neutral (pointing at 12 o'clock, x = cx)** — any non-zero drawn angle causes a rotation offset bug. ARCH-04: one source of truth for hand position.
- **Coming-soon branch is the live curtain** — alug is NOT yet live. To go live: flip GitHub Pages source to `main` in GitHub Settings. Never merge `coming-soon` into `main`.

## Critical files
| File | Why |
|---|---|
| `coming-soon` branch `index.html` | The live curtain at alug.co.in — one source of truth for the watch SVG, wordmark, and JS clock |
| `main` branch `js/app.js` | `heroWatchSVG()` and `initHome()` — watch renderer + clock for the full site |
| `main` branch `index.html` | Cache-busting `?v=N` suffix — must be bumped in ALL 10 HTML files when CSS/JS changes |

## Deployment
GitHub Pages, auto-deploy from source branch within ~1–2 min. CDN cache TTL: up to 600s.

- **Currently live branch:** `coming-soon`
- **To go live (flip to full site):** `curl -X PUT https://api.github.com/repos/kanwarpalss/alug/pages -H "Authorization: token <PAT>" -H "Content-Type: application/json" -d '{"source":{"branch":"main","path":"/"}}'`
- **Never use `gh api -f source=...`** — sends form-encoded; API expects JSON; returns 422
- **Verify live state** (bypasses CDN + browser cache): `curl -s "https://alug.co.in/?cb=$RANDOM" | grep <marker>`
- **Cache bust on JS/CSS change:** bump `?v=N` in ALL HTML files (`sed -i '' 's/?v=8/?v=9/g' *.html`)

## Test commands
No test suite. Manual verification:
1. `python3 -m http.server 4173` — preview locally
2. In browser JS console: `document.getElementById("hour-hand").getAttribute("transform")` — confirm rotation = `h * 30` for current hour

## Project-specific rules
- **macOS `sed -i` requires empty-string arg:** `sed -i '' 's/old/new/' file` — omitting `''` creates garbage backup files (`atch.html`, etc.)
- **rAF pauses in background tabs** — expected browser behavior; resumes on focus
- **Google Fonts is the ONLY external CDN dependency** — no frameworks, no npm, no build
- **Design palette (do not alter):** `--paper: #F3EDE1`, `--green: #24423A`, `--orange: #C4562A`, `--ink: #2A241B`
- **Fonts:** Inter Tight (body) + Fraunces (serif accent)
