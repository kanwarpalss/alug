# CLAUDE.md — alug project rules

## Identity rules (LOCKED — never change without KP explicit go)
- Brand name is always **alug**, all lowercase, even at sentence start.
- Wordmark recipe is LOCKED v3 "the dial" — see SPEC.md §2. Never modify `.logo` CSS without reading the recipe string first.
- Tagline: "different straps for different wrists."
- Positioning: mechanical watches only. No smartwatches. No generic "premium straps" copy.

## Design system rules
- Palette is "vintage atelier" — paper `#F3EDE1`, green `#24423A`, orange `#C4562A`, espresso ink `#2A241B`. No pure white, no pure black, no golden hues — banned by KP three times.
- Serif headlines: Fraunces. Body: Inter Tight. No other typefaces.
- Cache-busting: bump `?v=N` in ALL 10 HTML files whenever css/alug.css or js/*.js change. Currently at `?v=7`.

## Catalog rules
- 3 fit families: `classic`, `curved`, `prx`. Signature lines: The 21 Club (21mm), Curve (curved-end), PRX Fit.
- Strap ids: kebab-case, Indian place name + material + colour.
- Every watch entry needs `render`, `variants`, `curation`. Every curation pairing must resolve to a real strap id.
- Lug widths are UNVERIFIED — carry the caveat line; do not remove it before manufacturer verification is done.

## Legal / accuracy gates
- Archive art series (art-reckon, art-moon, art-gravity, art-reverso-nuit, art-monaco-gulf) carries real brand trademarks — KP's decision. Every archive artwork page MUST carry the homage disclaimer. Do NOT add new archive pieces with real trademarks without flagging to KP.
- Community pairing copy cites r/Watches, WatchUSeek, OmegaForums — mark as "community consensus" and flag for pre-launch thread verification. Never state as fact.

## Dev workflow
- Serve: `python3 -m http.server 4173` (or use `.claude/launch.json` name `alug-site`).
- No build step, no dependencies. All rendering is runtime JS + SVG.
- SPEC.md is the project brain. Read §2 before touching brand; §5 before any major decision; §7 before publishing.
- Git not yet initialised — run `git init && git add -A && git commit -m "init: alug prototype"` before any destructive change.

<!-- BEGIN:hq-continuity — generated block, do not hand-edit.
     Source: AI HQ/System/project-claude-template.md
     Propagate: python3 ~/"AI HQ/System/bin/sync-project-rules" -->

## Continuity — if your session dies mid-task

KP runs several agents (Claude, Codex, ChatGPT, Grok) and **credits expire
mid-task**. This section is here because you may be an agent that never reads
KP's global rulebook — do not assume someone else is handling continuity.

**Before you start**, check whether a previous session was cut off:

```bash
python3 ~/"AI HQ/System/bin/resume"          # add --json if you parse it
```

Exit 3 means nothing to resume. Otherwise it prints what the last agent was
doing, what it had landed, what failed, and what not to redo. **Report that to
KP and wait** — do not silently continue someone else's plan.

**While you work**, leave a trail so the next agent can pick up from any
instant. Claude Code does this automatically via hooks; **every other agent
must do it by hand**:

```bash
FR=~/"AI HQ/System/flight-recorder.py"
python3 "$FR" --session "<your-session-id>" --cwd "$PWD" --prompt "<what KP asked>"
python3 "$FR" --session "<your-session-id>" --note "Edit ok path/to/file.ts"
python3 "$FR" --session "<your-session-id>" --note "Bash FAIL npm run build"
python3 "$FR" --session "<your-session-id>" --intent "next=<the very next step>"
python3 "$FR" --session "<your-session-id>" --close   # only on a clean finish
```

Update `--intent` every ~15 meaningful actions, and always before a risky or
long-running step. A journal with no `--close` is what marks the session as
interrupted, so **never close a session you did not actually finish**.

**Durability:** the journal is ephemeral (14 days) and is for handoff only.
Anything worth keeping goes in `SPEC.md` §9 at session end — git and SPEC.md
are the permanent record, the journal is not.

<!-- END:hq-continuity -->
