# Reference data

Platepress ships read-only tables for common sheetfed grades, signature partition presets and micron-level press tolerances. Planning, gang imposition, preflight and calibration commands consult these records instead of hard-coded literals scattered through the codebase.

## Paper catalog

Each row describes a mill grade: basis weight, nominal calliper, grain direction, coating and a stable `id` used in job JSON. Lookup helpers return one grade or the full list for tooling.

```sh
node dist/cli.js reference papers
node dist/cli.js reference papers text-80-smooth
```

## Signature presets

Presets name a target page count and an ordered list of sections (sheet counts and folding style). They are starting points for `plan`; operators still edit the job when a customer asks for a non-standard gathering.

```sh
node dist/cli.js reference signatures
node dist/cli.js reference signatures booklet-12pp-3sig
```

## Tolerances

`PRESS_TOLERANCE_STEPS` lists accepted registration deltas in micrometres for common press models. Preflight and calibration compare measured samples against these steps before accepting a correction.

```sh
node dist/cli.js reference tolerances
```

## Library access

```ts
import { lookupPaper, presetByName, PRESS_TOLERANCE_STEPS } from "platepress/reference";
```

The tables are generated offline from mill specification PDFs and internal bench measurements. Regenerate them with `node scripts/generate-reference-catalog.mjs` when suppliers publish revised sheets.