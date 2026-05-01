# Artwork preflight

See the [source revision workflow](preflight-revisions.md) to select affected sheets, [font auditing](preflight-fonts.md) to inspect glyphs and [interactive source inspection](preflight-interactive.md) for layers, bookmarks and form appearances.

A page can declare a high-resolution image once, draw it twice at different sizes, then draw it again inside a scaled form. Platepress follows the drawing operators and records each placement. Its findings carry the physical page number, resource path and byte offset into the decoded content. All commands run against local files. After `npm run build`, use `node dist/cli.js preflight --help` for the command list.

## Inspect incoming artwork

```sh
platepress preflight summary artwork.pdf
platepress preflight scan artwork.pdf examples/preflight/book-offset.json
platepress preflight inks artwork.pdf
platepress preflight output-intents artwork.pdf
platepress preflight job run.json offset
```

`scan` reports both measurements and policy findings. `summary` reduces these to counts and ranges. `inks` inventories observed process and spot colors. `output-intents` reads the embedded destination ICC profile, identifies malformed tags and compares its channel count with the PDF declaration.

Consult `complete` as well as `pass`. A recognized error or an incomplete scan prevents a pass. Warnings can still pass a policy. Incomplete findings retain their location even if a custom profile suppresses their diagnostic. The CLI prints the assessment as JSON. A successful command exit means the report was produced. Check its fields to make a production decision.

Reported page boxes and type sizes are in points. Images report independent X/Y effective PPI along the transformed image axes. Curves and arbitrarily shaped clips use conservative extents. A stroke uses the smaller principal scale of its current transformation. Ink percentages for flat CMYK painting are the sum of its four channels. Patterns, masks, partial transparency, text outlines and complex clipping can change what physically prints. The inspection describes PDF structure and commanded painting. A rendering proof is a separate observation. The technical reference is the [Adobe PDF Reference, sixth edition](https://opensource.adobe.com/dc-acrobat-sdk-docs/pdfstandards/pdfreference1.7old.pdf).

The `job` command checks bytes against every selected source digest and fans findings out to sheet, face, panel and section addresses. It evaluates density again at final imposed scale. Its optional final argument selects a reprint using the same sheet selection grammar as the imposition planner. Unused sources are skipped. Artwork paths are relative to the job file.

## Evaluate a policy or revision

```sh
platepress preflight profile offset
platepress preflight diff artwork-v1.pdf artwork-v2.pdf offset
```

Start a custom policy with its own `name`. Unspecified options use the general production defaults. For a customized offset policy, save the full `profile offset` output, update its name and edit it. `overrides` maps a rule name to `info`, `warning`, `error` or `off`. A color-space or spot-color allowlist applies to painted uses. `minimumBleedPt` measures each edge of the declared BleedBox relative to TrimBox. It cannot prove that artwork reaches that edge.

`diff` matches exact evidence first, then pairs remaining findings in the same rule, page and resource category. An offset shift alone leaves an observation unchanged. A policy fingerprint covers all evaluated settings. Reports with different profiles or settings require a new comparison under common settings.

## Inspect pixels

```sh
platepress preflight rasters artwork.pdf
```

A second optional argument sets `maxPixels`, `maxDecodedBytes`, `bins`, `inkLimit` and `pages`. This pass locates used image XObjects and examines their samples. It reconstructs packed 1-, 2-, 4-, 8- and 16-bit channels, PDF Decode arrays, Indexed palettes, TIFF differencing and PNG row predictors. Histograms give normalized channel code values. DeviceCMYK images include the number of pixels above the chosen total-ink threshold, the highest observed combination and its source pixel coordinates. Stencils report marked and clear counts after Decode inversion. JPEG, JPEG2000, inline payloads and unsupported color models appear with a reason. A partial pixel report preserves successful images.

These statistics describe the full underlying image, including samples outside the crop. Scaling, clipping, opacity, overprint and downstream separation can change a finished plate. ICCBased channel values are normalized device codes. See [color measurements](preflight-color.md) for profile transforms and physical proof measurements.

## Select and repair pages

```sh
platepress preflight labels artwork.pdf
platepress preflight pages artwork.pdf examples/preflight/tail-selection.json
platepress preflight repair-plan artwork.pdf recipe.json
platepress preflight repair artwork.pdf recipe.json reviewed-artwork.pdf
```

Physical pages count from one. Page labels can use decimal, Roman, repeated alphabetic or prefix-only numbering. Selections combine segments with inclusive `first` and `last` references, a positive `step` and an optional `odd` or `even` physical parity. A numeric endpoint selects a physical page. Use `{"fromEnd":1}` for the last page or `{"label":"Cover","occurrence":2}` for the second identically labelled cover. A reversed interval walks backward. Choose `duplicates` from `keep`, `first` or `reject`, and `order` from `as-requested` or `document`.

A repair recipe binds to the SHA-256 from `scan`. The operations are simulated in order before the output is published. Page boxes are expressed in physical points even when a source uses UserUnit. A crop edit updates fallback trim, bleed and art boxes where the source lacks explicit entries. The following recipe illustrates the shape. Replace the digest with the actual source value.

```json
{
  "version": 1,
  "sourceDigest": "<64 lowercase hexadecimal digits>",
  "operations": [
    {
      "op": "box", "target": "trim", "onlyIfMissing": true,
      "shape": {
        "kind": "inset", "from": "crop",
        "edges": {"left": 9, "right": 9, "top": 9, "bottom": 9}
      }
    },
    {
      "op": "drop-annotations", "match": "links",
      "pages": {"segments": [{"first": 1}]}
    }
  ]
}
```

Box shapes can also copy a named source box, use an exact rectangle or expand outward. `clipToMedia` permits clamping an oversized result to the media boundary. `rotate` uses signed quarter turns, in `add` or `set` mode. `labels` replaces the range table and makes the resulting labels available to later operations. `drop-annotations` removes matching page entries. It does not flatten marks into artwork or sanitize related catalog objects. Review the plan before applying operations that remove visible annotations. The output path must be new. A no-op returns the original bytes.

## Review a release

```sh
platepress preflight review-open artwork.pdf production intake.json
platepress preflight review-status intake.json 2026-01-08T12:00:00Z
platepress preflight review-apply intake.json decisions.json reviewed.json
platepress preflight review-status reviewed.json 2026-01-08T16:00:00Z
platepress preflight review-revision reviewed.json updated-artwork.pdf production 2026-01-09T10:00:00Z
```

A review case binds to the source SHA-256, policy fingerprint and inspected pages. Each item gets an ID from its evidence and occurrence. A decision batch names the previous review head, actor, timestamp and a nonempty list of commands. Copy the head from `review-status`. Commands can `assign`, `comment`, `accept`, `reject` and `reopen` items. An acceptance or rejection requires a reason. A later decision requires reopening the item. An acceptance can expire at an explicit timestamp.

The optional policy passed to `review-open` chooses required severity levels, whether errors may receive approval, whether all pages are required and whether an assignee can accept their own item. Incomplete analysis always blocks release. The default requires warning and error findings to be resolved. Hashes detect changes during replay and guard against stale batches. They are content checksums. Actors are operator-supplied names. `review-revision` shows which observations survived a PDF change and opens a fresh case so the earlier decisions remain bound to their original source.
