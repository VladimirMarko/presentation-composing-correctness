# Correctness that composes

A fifteen-minute reveal.js presentation for programmers new to formal verification.
The introduction covers code review, type signatures, and the limits of tests.
Separate slides give the specification, representation, and composition room to read.
The nineteen-slide Walkthrough follows a sorting function through a reference, a
specification, and a checked square. Sequential composition combines the sorting square with
`maybeHead` to return the first record with greatest key, or `none` for empty input. Planned duration: 14:30 plus 30 seconds for a question or pacing variation; rehearse
to confirm the pacing. Slides use plain styling and no animated transitions.

## Presentations

- **Walkthrough**: the current narrative.
- **IPA**: a separate adaptation with an explicit introduction and critical reflection.
- **Early draft**: the archived opening and older examples.

Open [Walkthrough](http://127.0.0.1:5173/walkthrough/),
[IPA](http://127.0.0.1:5173/ipa/), or
[Early draft](http://127.0.0.1:5173/early-draft/) after starting the server.
See [versions.md](versions.md) for the criteria mapping, timing, and file roles.

## Run the presentation

From this repository:

```sh
direnv allow
direnv exec . pnpm dev
```

Open **http://127.0.0.1:5173/** and choose a presentation. Keep the terminal running;
press `Ctrl+C` there to stop the server. With direnv's shell hook active, the
last command can be shortened to `pnpm dev`.

The Nix shell provides Node.js and pnpm and runs `pnpm install --frozen-lockfile`
when initialized. direnv also watches the package manifest and lock file so
dependency changes refresh the environment. If you do not use direnv, run
`nix develop` first and then `pnpm dev`. See [development details](DEVELOPMENT.md).

The preserved longer opening is at **http://127.0.0.1:5173/early-draft/**.
It retains the earlier ascending-sort example and mixed pseudocode. The current
main talk uses highlighted Lean and descending stable sorting.

## Present

The hosted [presentation chooser](https://vladimirmarko.github.io/presentation-composing-correctness/)
opens in a browser on any computer. Direct links:
[Walkthrough](https://vladimirmarko.github.io/presentation-composing-correctness/walkthrough/)
and [IPA](https://vladimirmarko.github.io/presentation-composing-correctness/ipa/).
Allow popups to use the presenter window on that computer.

Pushes to `master` rebuild and publish `dist/` through
[the Pages workflow](.github/workflows/pages.yml), using the pinned Nix environment.
The workflow can also be run manually from GitHub Actions. Repository Settings →
Pages must use **GitHub Actions** as its source. Only the built presentation is
published, including its speaker notes. Hosting requires the repository to remain
public on GitHub Free; making it private again can take the site offline.

- `Space` or `Right`: advance (or reveal the next step in the extended version).
- `Left`: go back.
- `Esc`: slide overview.
- `F`: fullscreen.
- `S`: open the presenter window. Allow its popup.
- IPA slide 7: Play/Pause, Step, and Reset control the bubble-sort animation.
  It pauses on leaving the slide; the same controls work in the current presenter preview.
- In the presenter: arrow keys or Previous/Next move the main presentation.
  Current/upcoming previews and spoken notes follow the main deck.
- Start timer begins timing; Pause freezes it; Reset returns to zero and stops it.
- Hide previews gives the notes more space. Close presenter, `Esc`, or `S` closes
  the presenter without closing the main presentation.

You can also start at [the presenter](https://vladimirmarko.github.io/presentation-composing-correctness/presenter/),
choose a presentation, and click **Open presentation**. Changing the selection
while connected switches the existing projection window and resets the timer.
Pressing `S` in that projection focuses its presenter. Either window can be
refreshed and reconnect to the other; closing the projection leaves the presenter
ready to open it again.

The projection window owns the live Reveal instance and animation state. The
presenter reads that window directly, copies its rendered slides for previews,
and forwards controls to it. Each pair of windows is independent. Both windows
must stay on the same origin. There is no server-side synchronization between
computers. Old `?version=` links, `?extended=1`, and `/presenter.html` remain
supported and resolve to the new routes.

All presentation assets are served locally. No network connection is needed
once dependencies have been installed. Serve the deck over HTTP; do not open
`index.html` directly as a file.

## Build and export

```sh
direnv exec . pnpm build
direnv exec . pnpm preview
```

The build is written to `dist/`; preview it at **http://127.0.0.1:4173/**.
To export all presentations:

```sh
direnv exec . pnpm export:pdf
```

- `dist/walkthrough.pdf`: Walkthrough, 19 slides.
- `dist/ipa.pdf`: IPA, 21 slides, ending with critical reflection.
- `dist/early-draft.pdf`: Early draft with all fragments visible.

The existing `slides.pdf` and `slides-complete.pdf` files remain copies of Walkthrough.
These are slide PDFs. The separate prose handout is [handout.md](handout.md).
PDF export uses Chromium, supplied by the Nix shell on Linux. On macOS, install
Playwright's browser once with `pnpm exec playwright install chromium`.

## Edit

| File | Purpose |
|---|---|
| [slide-outline.md](slide-outline.md) | Walkthrough script, code examples, and speaker notes. |
| [ipa-outline.md](ipa-outline.md) | Separate IPA script and critical reflection. |
| [versions.md](versions.md) | Version names and application of the IPA criteria. |
| [extended-outline.md](extended-outline.md) | Preserved longer opening; rendered by `src/extended-slides.js`. |
| [src/slides.js](src/slides.js) | Projected content, reveal steps, and SVG diagrams. |
| [src/decks.js](src/decks.js) | Presentation metadata, content selection, and PDF settings. |
| [src/routes.js](src/routes.js) | Routes relative to the hosting root and legacy links. |
| [src/session.js](src/session.js) | Direct connection between projection and presenter windows. |
| [src/presenter.js](src/presenter.js) | Presenter navigation, cloned previews, notes, and manual timer. |
| [src/style.css](src/style.css) | Typography, colors, and layout. |
| [handout.md](handout.md) | Earlier, fuller prose draft; it has not yet been synchronized with all slide revisions. |

The deck reads its code examples and speaker notes from the outline. Changes to
projected prose or reveal order also belong in `src/slides.js`. Vite reloads the
presentation while `pnpm dev` is running.

The main deck’s Lean blocks are exact excerpts from [examples/Slides.lean](examples/Slides.lean)
and the isolated [reference-proof exercise](examples/ReferenceExercise.lean).
The companion includes executable insertion sort, merge sort, and bubble sort.
It proves sequential square composition and the `maybeHead` square. The resulting
`greatest` square requires a supplied sorting correctness proof. It does not
prove the sorting algorithms correct or establish the specification's existence
and uniqueness. Those obligations remain explicit parameters; there are no
admitted proofs in the core file. The isolated reference exercise contains one
labelled `sorry`, which is a missing proof, not evidence.

The single sorting specification, `sortSpec`, uses a generic `theUnique` helper
to select the unique output satisfying preservation, descending order, and
stability. The helper requires an existence-and-uniqueness proof. The definition
is noncomputable; it describes the result without prescribing an algorithm.
Composition laws use locally bundled KaTeX fonts.
The list-backed array wrappers demonstrate semantics, not a performance result.

The example follows conaled's [square representation](../conaled/Squares.lean):
`Rep` describes runtime and meaning types and a decoding map; `Square` stores
implementation, specification, and their commuting proof. A natural-number
increment example sits beside these generic structures on the slide.
Sorting then instantiates them with array-to-list representations.

The closing sequence composes sorting with `maybeHead`, shows the executable
implementation, and ends with three takeaways. Callers use the checked
interfaces without inspecting proof bodies. The companion's `compose_spec` and
`compose_impl` laws establish the resulting fields; `Square A B` alone would
not determine those fields. The complete composition proof stays in
`examples/Slides.lean`. Lean syntax uses capitalized type parameters and
parenthesized arguments, with Lean's required space before each argument.
Highlighting uses [Shiki's Lean grammar](https://shiki.style/languages)
with a locally bundled light theme.

Check the displayed snippets and their companion proof with the pinned Lean toolchain:

```sh
direnv exec . nix shell --inputs-from . nixpkgs#elan --command pnpm check:lean
```

With Lean already on PATH, use `pnpm check:lean`. Alternatively set `LEAN` to its
executable path. The check rejects all warnings in the core file and requires exactly the expected
missing-proof warning in the separate exercise. It also fails if a projected Lean
block differs from its source. The core never imports the unfinished exercise.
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
