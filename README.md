# Platepress

Platepress is a local prepress stack for **folded booklet imposition**, **structured PDF preflight**, **press calibration** and **verified press handoff**. It plans two-up signatures from customer PDFs, renders duplex press forms, diffs revisions after a partial run, and packages bindery tickets with optional portable press packets. Guillotine shop-floor execution, variable-data mailers and stockroom cycle counting are out of scope here; see [product scope](docs/product-scope.md).

## Run a fold check

Use Node 22 or later. Install the locked dependencies once. Compilation, PDF generation and tests then run offline.

```sh
npm ci
npm run build
node dist/cli.js render examples/fold-check/job.json booklet.pdf
node dist/cli.js bindery examples/fold-check/job.json
node dist/cli.js proof examples/fold-check/job.json S001-02 middle-sheet.svg
```

The example contains an original twelve-page orientation target, its generator and a job for three nested sheets. The press PDF has six faces. On the first sheet, fold the front around pages 12 and 1. The reverse carries pages 2 and 11. Nest the remaining sheets in the order on the bindery ticket. When making a physical dummy, use actual-size printing and a duplex setting that backs up the job's chosen orientation. The SVG identifies content and head direction on both faces.

To run the same job on larger parent stock, use the supplied press specification. The gang planner positions booklet faces on the parent sheet.

```sh
node dist/cli.js gang-plan examples/fold-check/job.json examples/fold-check/parent.json
node dist/cli.js gang-render examples/fold-check/job.json examples/fold-check/parent.json parent.pdf
```

Browse mill grades and signature starting points:

```sh
node dist/cli.js reference papers VP-PAPER-0001
node dist/cli.js reference signatures 8pp-nested-1
```

## Core commands

| Command | Result |
| --- | --- |
| `inspect SOURCE.pdf` | Page count, SHA-256 and consecutive runs of pages with the same trim dimensions and rotation. Use these values when registering source artwork. |
| `plan JOB` | Signature sequence, page and blank counts, panel positions on both faces, a physical identity for each printed form and a fingerprint for this revision. |
| `render JOB OUTPUT.pdf [SELECTION]` | Imposed PDF, alternating front and back, from the outermost sheet inward in each signature. |
| `proof JOB SHEET OUTPUT.svg` | Dimensioned-to-scale diagram with content addresses and head orientation. |
| `select JOB SELECTION` | Complete sheet records for a reprint request, in press order. |
| `bindery JOB [SELECTION]` | Outside-to-inside nesting instructions. A partial request also identifies previously printed sheets needed for the affected gathering. |
| `diff OLD_JOB NEW_JOB` | Added, retained, changed and retired sheet addresses and, where needed, a ready-to-use reprint selection for the new revision. |
| `estimate JOB RUN` | Required stock, makeready, expected spoilage, inventory shortfall, packs to buy and remaining sheets by stock grade. |
| `reconcile JOB LOG` | Current physical counts by form, incomplete backs, finished shortages, and the number of complete books that can be collated. |
| `recover OLD_JOB NEW_JOB LOG COPIES` | Transfer instructions for finished stacks and front-printed stock, the new forms that still require both faces, and surplus from the prior run. |
| `gang-plan JOB PRESS` | Parent layouts for a selected stock, planned copies on each side, and guillotine strip cuts. |
| `gang-render JOB PRESS OUTPUT.pdf` | Duplex PDF for the planned parent sheets. Printed booklet faces are reused as PDF forms. |
| `reference papers\|signatures\|tolerances` | Read-only catalog tables for grades, gathering presets and micron tolerances. |

Paths for source artwork resolve relative to the job file. Job, run and selection inputs are JSON; commands producing JSON write to stdout. PDF and SVG output requires a free destination name. Platepress publishes completed files atomically through a sibling hard link on filesystems supporting hard links.

## Shop workflows

The command groups below share the booklet job, its stock IDs and the planned physical forms. Each group has a built-in `--help` listing its commands and arguments.

| Group | Operator workflow |
| --- | --- |
| [Preflight](docs/preflight.md) | Inspect incoming artwork, review findings and check press proofs. |
| [Reference data](docs/reference-data.md) | Paper catalog, signature presets and tolerance tables. |
| [Purchasing](docs/purchase.md) | Source shortages, receive paper on a purchase order and reconcile supplier invoices. |
| [Scheduling](docs/schedule.md) | Allocate press and finishing capacity across operations with changeovers and drying lags. |
| [Press calibration](docs/calibration.md) | Measure a printed register target and apply an accepted correction to artwork. |
| [Book construction](docs/binding.md) | Size covers from a book block, produce cover artwork and inspect the gathered sections. |
| [Costing](docs/costing.md) | Estimate quantity breaks, issue customer terms and compare costs with stock and labor records. |
| [Packing and dispatch](docs/dispatch.md) | Choose carton loads, build pallets, assign drops and reconcile deliveries. |
| [Production tracing](docs/trace.md) | Follow issued paper through printed stacks, gathered books and delivered cartons. |
| [Press handoff](docs/packet.md) | Deliver a portable press PDF, register of faces, bindery ticket and optional originals in one verified archive. |

## Library and formats

The public TypeScript API is exported by `src/index.ts`. Planning and press reconciliation are pure functions. Rendering accepts an asynchronous byte loader so applications can use their own asset storage. See the [job and press formats](docs/operator-guide.md) for input fields, physical conventions and examples.

```ts
import { readFile } from "node:fs/promises";
import { planJob, reference } from "platepress";

const job = JSON.parse(await readFile("examples/fold-check/job.json", "utf8"));
const plan = planJob(job);
const grade = reference.lookupPaper("VP-PAPER-0001");
console.log(plan.fingerprint, grade?.basisWeightLb);
```

## Build and verify

```sh
npm run check
docker build --target test -t platepress-test .
docker run --rm --network none platepress-test npm run check
docker build -t platepress .
docker run --rm --network none platepress --help
```

The Docker test stage contains the source, locked dependencies and test runner. The final image runs the compiled CLI as the Node user. GitHub Actions exercises both images. The suite includes folded-sheet examples, an exhaustive oracle for small constrained signature partitions, revision and production accounting checks, Linux-portable filesystem tests, PDF rendering, and commands executed through the compiled CLI. It runs with local files and ephemeral directories.