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

## Reprints and revisions

Copy the `fingerprint` of the current plan into a selection. A request may combine physical sheet IDs and inclusive ranges of section occurrences. Every selected occurrence brings its entire duplex sheet. Selections are deduplicated and emitted in original press order.

```json
{
  "fingerprint": "<value from plan>",
  "sheets": ["S001-03"],
  "pages": [{ "section": "sequence", "first": 2, "last": 3 }]
}
```

Sheet IDs are addresses in a specific revision. Reordering sections can move their content. A physical form hash includes media, fit policy, position, rotation, creep, source digest and page number. Renaming a section alters logical addresses and the plan fingerprint. Renaming or relocating the source file while preserving content keeps its physical identity. Replacing a PDF invalidates every form using that PDF's digest. This conservative choice lets operators establish identity without comparing rendered pixels or trusting filenames. `diff` compares matching addresses and retires vanished ones. `recover` can additionally find physically compatible stock at different addresses.

## Parent sheets and the cutting sequence

A press spec chooses a `stock`, parent `width` and `height`, four `margins`, `gap`, `orientations`, `flip`, `order` and `copies`. An optional job-pinned `selection` restricts the forms. For an example, see `examples/fold-check/parent.json`. All forms on a parent run must use the same stock grade. Here `copies` is the required quantity of each selected form.

Platepress evaluates horizontal strips, with each strip carrying either upright sheets or sheets quarter-turned counterclockwise. It maximizes yield within this guillotine-cut family. The `mixed` setting permits both strip orientations and favors fewer rotated slots on equal yields. Uniform modes are `upright` and `quarter`. It centers the strip block within the usable area and centers each strip's slots independently. The gap occurs between adjacent items. Slots count from the lower-left of the front, across the strip and then up the parent. The cut ticket gives boundaries for trimming on both sides of each gap. The limits are 256 slots per parent and 100,000 printed sheet placements per run.

For `side-turn`, the reverse mirrors slot positions across the full parent width. For `end-turn` it mirrors them across the full parent height. The reverse artwork orientation also accounts for how its child sheet was placed. Asymmetric margins on the front therefore produce corresponding mirrored margins on the back.

With `across`, the copy stream advances across each parent before moving to the next parent. With `cut-stack`, it advances through all parents at one slot before moving to the next slot. After cutting, collecting occupied piles in slot order reconstructs the form-major copy sequence. Incomplete runs leave some slots empty, and the reverse leaves the matching physical locations empty.

## Stock estimates and press returns

A run estimate takes `copies` and a `stocks` array. Each selected stock needs its `id`, `onHand` raw sheets and `packSize`. Optional `setup` is physical makeready sheets per distinct form. Optional `spoilageBps` is expected loss per 10,000 running sheets, strictly less than 10,000. Variable sheets are rounded upward separately per form. Setup is then added, on-hand stock deducted and the shortfall rounded up to purchasable packs. A selection estimates only its included forms. These figures describe direct booklet-sheet runs.

A press log names the plan fingerprint, the ordered number of `copies` and a chronological `events` array. Example events for one sheet are below. Event IDs identify individual shop-floor entries across the whole log.

```json
[
  {"id":"front-17","sheet":"S001-01","activity":{"action":"front","good":103,"waste":4}},
  {"id":"back-22","sheet":"S001-01","activity":{"action":"back","good":99,"waste":2}},
  {"id":"qc-3","sheet":"S001-01","activity":{"action":"discard","stage":"finished","count":1}}
]
```

Good fronts become stock awaiting a back. Good backs become finished sheets. Back-pass waste consumes an already printed front. A discard consumes sheets from its named stage, either `front` or `finished`. An identical logical event with an existing ID is replay-safe. A conflicting reuse fails the reconciliation.

Book-level events omit the sheet field and take a positive count. For example, `{"id":"bind-1","activity":{"action":"bind","count":20}}` withdraws twenty complete sets from the finished stacks. Every form must be available at that point in the log. Use `ship` for bound books leaving the shop and `reject-bound` for failed finishing inspection. Every sheet row conserves issued stock across awaiting backs, unbound finished sheets, sheets incorporated into books and sheet-level waste. Collatable books are bounded by the scarcest remaining form. Deliverable copies include bound stock on hand and collatable sets up to the outstanding order.

When an order is revised, supply the old log and the number of copies still required from unbound stock to `recover`. First the planner assigns matching fully printed sheets. Then it assigns usable existing fronts for printing new backs. Within each phase it reserves matching original addresses before transferring surplus between addresses in press order. Each physical unit can be assigned once. The report enumerates transfers, fresh two-face impressions still needed, and unassigned stock. Record all binding and dispatch events before recovery so an already assembled book cannot donate the sheets inside it.
