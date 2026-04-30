# Product scope

Platepress targets commercial sheetfed shops that impose folded booklets, run structured preflight, and hand verified press packets to the floor. The repository intentionally omits variable-data composition, guillotine shop-floor execution and full stockroom cycle counting. Those workflows live in dedicated MIS or VDP systems; this codebase stays focused on signature geometry, artwork integrity and press-to-bindery continuity.

## In scope

- **Core imposition** — `plan`, `render`, `proof`, `gang-plan`, revision diff and recovery across partial press runs.
- **Preflight** — PDF inspection, font and colour diagnostics, interactive review flows documented under `docs/preflight*.md`.
- **Press calibration** — register targets, measurement capture and accepted corrections.
- **Production accounting** — `estimate`, `reconcile` and costing hooks that read shared inventory ledger events (receipts and issues) without operating a warehouse UI.
- **Bindery and dispatch** — binding tickets, carton loads, trace stacks and portable `packet` archives for offline verification.
- **Reference tables** — mill paper catalog, signature presets and tolerance matrices exposed through `platepress reference` and the TypeScript API.

## Out of scope (removed modules)

| Former area | Reason |
| --- | --- |
| Variable printing | High-volume personalization pipelines need postal cleansing, inserter simulation and statement writers that are unrelated to booklet imposition. |
| Cutting execution | Guillotine sequencing, offcut genealogy and shop-floor replays duplicate equipment-specific MES features. Parent-sheet gang planning remains in the core CLI. |
| Stockroom operations | Cycle counts, outlook reports and pick lists are ERP functions. Purchase receiving still posts ledger transactions through `src/inventory`. |

## Integration points

Purchasing and costing continue to call `inventoryAt` and `appendStockTransaction` so shortage estimates stay consistent with received lots. Trace and dispatch schemas reuse the same stock identifiers (`stockroomId` in JSON) for backward compatibility with existing job archives.

When a shop needs warehouse dashboards, export ledger JSON from purchase receiving into their ERP. Platepress does not visualize bins or reservations on its own.