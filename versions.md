# Presentations

All presentations address programmers without prior proof experience. Their names
identify different presentations, not successive replacements.

The root URL shows the presentation picker. Direct links below open the selected
deck. Each route is relative to the hosting root, including the repository prefix
on GitHub Pages. `/presenter/` offers selection before opening a projection;
`/ipa/presenter/` preselects IPA. Legacy `?version=` and `?extended=1` links still
work; an empty or unknown legacy selection shows the picker.

| Name | Route | Script | PDF |
|---|---|---|---|
| **Walkthrough** | `/walkthrough/` | `slide-outline.md` | `walkthrough.pdf` |
| **IPA** | `/ipa/` | `ipa-outline.md` | `ipa.pdf` |
| **Early draft** | `/early-draft/` | `extended-outline.md` | `early-draft.pdf` |

Walkthrough retains the existing 19-slide narrative and 14:30 pacing estimate.
IPA shares the code and diagrams, introduces the question and route explicitly,
and ends with a critical reflection on proof effort, adoption costs,
Lean's extraction difficulties, and the limits of specifications. Its 21 slides target 14:40, with 20 seconds spare.
Early draft preserves the older ascending-sort example and mixed pseudocode.

Timing is a planning estimate. Neither a PDF export nor a browser test establishes
that a presenter will meet the 10–15-minute limit.

## How IPA applies the criteria

Source: `/home/vlad/ipa-präsentation-kriterien.md`.
Product demonstrations and the presenter's delivery are excluded as requested.

| Criterion | Action in IPA |
|---|---|
| F&P01.1: introduction, main part, critical reflection | Page 1 states the question and route; pages 2–20 develop the argument; page 21 critically assesses it. |
| F&P01.2: relevant priorities | The introduction identifies proof reuse as the focus. The ending weighs proof reuse against proof effort, adoption costs, and extraction difficulties. |
| F&P01.3: logical sequence | Code review → contract → proof → square → composition → executable result → reflection. |
| F&P01.4: 10–15 minutes | Speaker notes budget 14:40. Actual compliance requires rehearsal and delivery. |
| F&P02.2: relevant media | Code previews, highlighted Lean, and diagrams support the argument. No extra animation or decorative media is added. |
| F&P02.3: visual presentation | Shared restrained typography, space around code, and laws below diagrams are retained; the new pages receive layout and PDF inspection. |
| F&P03.1: clarity | The opening states what the audience will learn. Reflection distinguishes checked agreement from whether a specification captures the intended requirements. |
| F&P03.2: coordination of language and media | The IPA script follows the projected code and diagrams and discusses the benefits and costs of adopting the approach. |

F&P02.1 concerns equipment and operational preparedness during delivery; it is
not claimed as satisfied by this adaptation. The existing local assets, presenter
controls, and PDF export remain available. F&P03.3 concerns confidence and body
language and is excluded. F&P04 is the product-demonstration section and is
excluded in full.

## Editing and verification

The two current scripts are separate. Code excerpts in both are checked against
`examples/Slides.lean` and the isolated reference exercise by `pnpm check:lean`.
Shared diagrams and code styling live in `src/slides.js`; its IPA-specific opening
and closing leave Walkthrough's content unchanged. Early draft uses its original
renderer.

`pnpm export:pdf` produces all three named PDFs. The Early draft PDF shows all
fragments on each slide. The old `slides.pdf` and `slides-complete.pdf` paths
remain copies of Walkthrough for existing links.

Run `pnpm test` for presentation selection, presenter navigation, and layout checks.
Inspect the affected presentation's exported PDF after content or layout changes.

The catalog in `src/decks.js` supplies presentation identity to routing, the
chooser, presenter selection, content loading, and PDF export. The Vite plugin
in `scripts/presentation-routes.mjs` emits real HTML entries for static hosting,
so a direct visit or refresh does not require server rewrite rules.
