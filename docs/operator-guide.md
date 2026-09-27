# Job and press formats

## Artwork and finishing

Start with `examples/fold-check/job.json`. Each stock, section and source has a unique ID within its own list. IDs start with an ASCII letter or digit and may include a period, underscore or hyphen. Lengths are integer micrometres unless the field explicitly refers to points. Source page numbers and section occurrence numbers start at one.

| Job field | Meaning |
| --- | --- |
| `version`, `id` | Version 1 and the enduring job identity used to compare revisions. |
| `trim.width`, `trim.height` | Finished face size. Two panels must fit side by side on every named stock. |
| `stocks[]` | Each entry has `id`, flat `width` and `height`, a `maxSheets` gathering capacity from 1 to 64, and optional `creepPerSheet`. Stock IDs identify actual stock grades across revisions. |
| `sources[]` | Each entry has `id`, relative `file`, `pages` and a lowercase `sha256` of the complete file. `inspect` returns the digest, count and trim information. |
| `sections[]` | Each entry has `id`, `stock`, `source` and one or more inclusive `ranges` with `first` and `last`. Descending and repeated ranges are useful for inserts and reused art. |
| `start`, `newSignature`, `keepTogether` on a section | The start side is `flow`, `recto` or `verso`. A forced new signature opens on fresh stock. A keep-together section must fit inside one signature. |
| `binding`, `back` | Choose `left` or `right` binding. The reverse PDF face is `upright` or `rotate-180` as a whole. Match the printer's physical turnover to a paper dummy. |
| `distribution` | `balance` spreads sheets across gatherings. `fill` favors longer early gatherings. |
| `fit` | `exact` accepts source trim dimensions within 0.05 PDF points and preserves scale. `contain` fits the whole trim within the panel. `cover` fills the panel and clips overflow. |

A stock change or requested signature break starts a new group. Within a group, the next page is recto when the current length is even. Requesting the other side inserts one blank. A section can begin on the back of the preceding section's last leaf. The planner protects the shared leaf when finding boundaries. It completes odd final leaves, chooses feasible partitions, and adds tail blanks until each signature folds in multiples of four. An infeasible protected run is reported to the caller.

Partition priorities in order are fewest signatures and fewest physical sheets. Balanced distribution next minimizes the sum of squared sheet counts. When candidate partitions otherwise tie, the longest feasible early segment wins. Physical folios include every blank. A section's logical ordinals count only its selected content occurrences. Jobs can contain up to 100,000 source placements.

## Physical geometry and PDF inputs

View a PDF face head-up. The origin is the sheet's lower-left corner and the fold is at half the stock width. Trim panels meet at the fold and are vertically centered. Depth zero is the outside sheet. At each deeper sheet, the left image moves toward the fold by `depth × creepPerSheet`, and the right image moves in the opposite direction. Trim clipping remains fixed. Right binding exchanges panel positions; a half-turn of the back also exchanges positions and rotates the images.

Rendering honors each source's TrimBox, its offset and its quarter-turn page rotation. A physical blank can have an empty PDF content stream. The renderer checks the digest and declared number of pages of each source it needs. Prepare flattened, print-ready art with unit-scale PDF coordinates. Printable annotation appearances and non-unit UserUnit need normalization before import. The output addresses trim-only, two-up folded work. Bleed generation, color conversion, platesetter calibration and PDF/X certification are outside this workflow. Use the target and a physical proof for press qualification.

