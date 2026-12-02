# Composing correctness

An incremental reveal.js presentation for programmers new to formal verification.
The default eight-slide talk follows a sorting function through a reference, a
specification, and a checked square. Composing it with `maybeHead` builds
`greatest` and its proof. Planned duration: 4:40 plus 20 seconds spare; rehearse
to confirm the pacing. Slides use plain styling and no animated transitions.

## Run the presentation

From this repository:

```sh
direnv allow
direnv exec . pnpm dev
```

Open **http://127.0.0.1:5173/** in your browser. Keep the terminal running;
press `Ctrl+C` there to stop the server. With direnv's shell hook active, the
last command can be shortened to `pnpm dev`.

The Nix shell provides Node.js and pnpm and runs `pnpm install --frozen-lockfile`
when initialized. direnv also watches the package manifest and lock file so
dependency changes refresh the environment. If you do not use direnv, run
`nix develop` first and then `pnpm dev`. See [development details](DEVELOPMENT.md).

The preserved longer opening is at **http://127.0.0.1:5173/?extended=1**.
It retains the earlier ascending-sort example; the short talk uses descending
order so the head is greatest.

## Present

- `Space` or `Right`: advance (or reveal the next step in the extended version).
- `Left`: go back.
- `Esc`: slide overview.
- `F`: fullscreen.
- `S`: presenter view with spoken text, notes, and a timer. Allow its popup.

All presentation assets are served locally. No network connection is needed
once dependencies have been installed. Serve the deck over HTTP; do not open
`index.html` directly as a file.

## Build and export

```sh
direnv exec . pnpm build
direnv exec . pnpm preview
```

The build is written to `dist/`; preview it at **http://127.0.0.1:4173/**.
To export both PDF variants:

```sh
direnv exec . pnpm export:pdf
```

- `dist/slides.pdf` preserves incremental reveal steps.
- `dist/slides-complete.pdf` shows each slide with all its reveals visible.

The default talk has no fragments, so both exports contain the same eight slides.
These are slide PDFs. The separate prose handout is [handout.md](handout.md).
PDF export uses Chromium, supplied by the Nix shell on Linux. On macOS, install
Playwright's browser once with `pnpm exec playwright install chromium`.

## Edit

| File | Purpose |
|---|---|
| [slide-outline.md](slide-outline.md) | Talk script, code examples, and speaker notes. |
| [extended-outline.md](extended-outline.md) | Preserved longer opening; rendered by `src/extended-slides.js`. |
| [src/slides.js](src/slides.js) | Projected content, reveal steps, and SVG diagrams. |
| [src/style.css](src/style.css) | Typography, colors, and layout. |
| [handout.md](handout.md) | Earlier, fuller prose draft; it has not yet been synchronized with all slide revisions. |

The deck reads its code examples and speaker notes from the outline. Changes to
projected prose or reveal order also belong in `src/slides.js`. Vite reloads the
presentation while `pnpm dev` is running.

The short deck uses illustrative pseudocode and assumes supplied primitive proofs.
It does not claim to have verified the dispatcher shown at the start.
The extended Lean examples illustrate unfinished proofs. `sorry` is explicitly marked;
this presentation is not a verified implementation of the sorting algorithms.

## Check

```sh
direnv exec . pnpm test
direnv exec . pnpm build
```

Browser checks cover keyboard reveals, presenter notes, slide coverage, layout
bounds, diagram-law placement, and locally served assets.

Repository-local agent workflows and presentation conventions are documented in
[AGENTS.md](AGENTS.md).
