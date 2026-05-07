# Reprint impact of a source revision

```sh
platepress preflight manifest accepted.pdf
platepress preflight artwork-diff accepted.pdf amended.pdf
platepress preflight impact job.json chapters accepted.pdf amended.pdf
```

`manifest` records a structural digest for each page. Content streams, effective page boxes, resources and printable annotation appearance data contribute separate fingerprints. Unchanged decoded content can match across object renumbering, metadata edits and ordinary lossless compression. Dictionary keys have a stable ordering. Opaque image encodings and predictor settings retain their encoded representation. A resource dictionary change can flag a page even when the changed resource was unused.

`artwork-diff` matches whole-page fingerprints first, then unique explicit labels and unique content fingerprints. Identical duplicate pages match in occurrence order. A one-for-one unmatched interval between stable neighbors can be paired by position. Its reason is reported as `anchored-position`. Set `inferPositions` to `false` to leave those pages unpaired. Supply explicit pairs to resolve ambiguous revisions.

```json
{
  "pairs": [{"before": 7, "after": 10}],
  "inferPositions": false
}
```

Added or deleted pages can shift physical numbers without reordering surviving pages. The report identifies relative movement using a longest monotone sequence of matched pages. Competing equally long alignments can yield different equally valid moved-page sets. Check the actual before/after page numbers when preparing an edit list.

`impact` verifies the original source digest and count against the job, then evaluates the original physical source-page references against the replacement. A sheet needs review when any of its placed source pages changes. Declared document output-intent or optional-content changes affect all placements from that source. The result contains both panel-level evidence and a reprint request tied to the replacement plan fingerprint. If a referenced page was removed, the result names each affected page and withholds a replacement plan pending an edit to the job ranges.

Manifest signatures compare stored print dependencies. A different content stream that draws the same image can receive a different fingerprint. Dynamic forms, viewer-generated appearances, inherited color handling, document actions and external resources can require an additional proof. Use the [interactive inspection commands](preflight-interactive.md) and [embedded font audit](preflight-fonts.md) to investigate these cases.
