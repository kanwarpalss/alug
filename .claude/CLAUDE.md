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
KP.** A request to continue or hand off authorizes continuing after reconciling
with git. Otherwise surface the context without taking over an unrelated task.

**While you work**, leave a trail so the next agent can pick up from any
instant. Claude Code and Codex have shared lifecycle hooks, but **check that
your journal is advancing**. Hooks must be loaded/trusted; if they are absent,
write manually using a unique session id (agent + machine + chat/date):

```bash
FR=~/"AI HQ/System/flight-recorder.py"
python3 "$FR" --session "<your-session-id>" --cwd "$PWD" --prompt "<what KP asked>"
python3 "$FR" --session "<your-session-id>" --note "Edit ok path/to/file.ts"
python3 "$FR" --session "<your-session-id>" --note "Bash FAIL npm run build"
python3 "$FR" --session "<your-session-id>" --goal "<goal>" --done "<landed>" --next "<next step>" --tests "<command/outcome or not run>" --blockers "<none or blocker>" --avoid "<do not redo>"
python3 "$FR" --session "<your-session-id>" --close   # only on a clean finish
```

Checkpoint at the first plan, each meaningful milestone, before a risky or
long-running step, at most ~40 actions, and immediately on a limit warning.
Combine it with your next work call; do not send a message just for the note.
**Never close unfinished work.** App exit is not task completion. On entry,
`resume --list`, `--session <id>`, and `--exclude-session <id>` distinguish
parallel chats. Keep separate worktrees separate; never overwrite a peer's WIP.

**Durability:** open journals survive until explicitly completed; closed
journals may age out after 14 days. Journals are for handoff only.
Anything worth keeping goes in `SPEC.md` §9 at session end — git and SPEC.md
are the permanent record, the journal is not.

<!-- END:hq-continuity -->

<!-- BEGIN:hq-screens — generated block, do not hand-edit.
     Source: AI HQ/Screens.md
     Propagate: python3 ~/"AI HQ/System/bin/sync-project-rules" -->

## Screens — read before touching anything KP looks at

Page, app window, dashboard, chart or report: these eleven rules apply. Each one
is a correction KP had to repeat in 2026. This project's own rules win if they differ.

1. **Leave me in control.** Filter, sort and search sit together on every list. Date choices include 1D and a custom range. What KP can see, he can add, edit and delete.
2. **Answer my question first, fold the rest.** The first view says in plain words what I came to find out and what I can do next. The key number comes first and on the left, its change on the right, big movers visible without a click. A new view is linked from where I'd look for it.
3. **Never bland.** A real theme, tinted cards, colour that means something, a little play.
4. **Say each thing once.** No total, label or heading repeated on the same screen.
5. **Same kind of thing, same look.** One style per control across the whole app. Reuse the existing one before making another.
6. **Hover for the value, click for the story.** Every chart point, bar and row.
7. **Numbers and labels tell the truth.** Rupees in L and Cr with Indian commas, dollars in K, no needless decimals. Label, unit and period match the data beneath them.
8. **The phone is a real screen.** At 390 px wide nothing is cut off, nothing scrolls sideways, and buttons are easy to tap.
9. **Readable at a glance.** Nothing important in grey or in tiny type.
10. **Errors are one plain line with a button that fixes it,** and they clear once it is fixed.
11. **Remember where I was.** Tab, filters, dates and scroll survive a reload and the back button.

**Big change? Rough picture first. Small tweak? Just do it.**

- **Big** means a new screen, tab or section, a redesign, or moving or replacing the main parts
  of a page. Before writing any screen code, show KP one low-fidelity picture: plain boxes, the
  real headings, his real numbers where you have them, phone and laptop side by side. Say in one
  line what question the page answers, then ask one thing: build this? His yes covers the whole build.
- **Small** means everything else: wording, colour, size, spacing, a filter or sort, one control or
  column, a bug fix, or anything he described exactly. Never stop for a picture. **If unsure, it's small.**
- He already approved a picture or plan for it, or nobody is there to answer (a scheduled run)?
  Don't ask. In a scheduled run, leave the big change unbuilt and save the picture for him.

**Before you call a screen done:** run `python3 ~/"AI HQ/System/bin/screen-check" <url>`,
fix what it finds, then open the phone and laptop pictures it saves and judge them as KP
seeing the page cold. The script sees only rules 7, 8 and 9; most corrections are about the
others. Record what you saw: `screen-check --judge <url> --question "<what he opens it to
find out?>" --answer "<what the first view tells him>" --next "<what he can do from here>"`.
If the first view doesn't answer the question, fix the screen.

<!-- END:hq-screens -->
