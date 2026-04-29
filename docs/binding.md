# Book construction

Start with a planned interior and measured stock properties. For the included fold check, run the following from the repository root.

```sh
node dist/cli.js binding block examples/fold-check/job.json examples/binding/materials.json
node dist/cli.js binding proof examples/fold-check/job.json examples/binding/materials.json examples/binding/case.json case.svg
node dist/cli.js binding mark-run examples/fold-check/job.json examples/binding/marks.json marked.pdf
```

Every dimension is in micrometres. Caliper describes a single leaf. Each folded sheet contributes two leaves to the block. Grammage is grams per square metre. Optional inserts contribute their own leaf area, mass and caliper. The material report accumulates fractional values before rounding. Compression applies per stock. Adhesive allowance applies once per book and sewing swell applies once per signature. A measured dummy can replace the calculated spine envelope for tooling. The calculation remains available in the block report.

The cover layout supports paperback wraps, separately cased boards, dust jackets and belly bands. Coordinates originate at the bottom left of the complete bleed sheet. Panels are listed from left to right as viewed from outside the book. Right binding reverses the strip order. The case's `overhang` is the board setback at the spine and `squareFore` is extension past the fore-edge. The flat board width is trim width plus fore-edge extension less setback. Corner cuts leave `cornerKeep` of each turn-in measured along its edge. `spineExtra` is the extra flat width specified by the binder. Derive these settings from the actual binding process and a dummy.

Use `binding layout` for guide coordinates and panel artwork areas. `binding proof` makes a dimensioned SVG. `binding die` makes a PDF drawing with cut, board and fold guides. Both include exterior bleed. Production composition through `binding render` accepts an artwork manifest with sources (id, relative file and SHA-256), outside layers, optional inside layers and a backing choice. A layer selects a source, one-based page and target panel or `spread`. Choose `panel` or `safe` for the area. Layers are painted in order. Inside targets mirror across the sheet width with long-edge backing or the height with short-edge backing. Artwork remains readable when flipped. Place a spread layer first to print through bleed and turn-ins. Production artwork and the drawing are separate outputs.

## Gathering control

`binding marks` lays out a staircase mark and an encoded signature number on the outermost sheet of each gathering. Set the width across the fold and the cell size along the spine. Foot and head clearances protect trim. The staircase repeats after the configured number of tracks. The encoded strip identifies up to 65,535 signatures and corrects a single damaged payload cell. It detects two corrupted payload cells. The start and end guards distinguish scanning direction. The operator supplies the job fingerprint alongside the scan because the strip encodes the signature ordinal.

`binding check JOB SCAN` expects one bit-string per gathering in stack order. The report identifies unreadable, inverted, missing, unexpected, repeated and displaced signatures. An increasing subsequence of recognized gatherings distinguishes an isolated wrong pickup from a shifted run of correctly ordered sections. Corrected reads require review by default. Set `acceptCorrected` to allow their use after optical verification.
