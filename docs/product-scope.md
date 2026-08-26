# Product scope

Platepress targets commercial sheetfed shops that impose folded booklets, run structured preflight, and hand verified press packets to the floor. The repository intentionally omits variable-data composition, guillotine shop-floor execution and full stockroom cycle counting. Those workflows live in dedicated MIS or VDP systems; this codebase stays focused on signature geometry, artwork integrity and press-to-bindery continuity.

## In scope

- **Core imposition** — `plan`, `render`, `proof`, `gang-plan`, revision diff and recovery across partial press runs.
- **Preflight** — PDF inspection, font and colour diagnostics, interactive review flows documented under `docs/preflight*.md`.
- **Press calibration** — register targets, measurement capture and accepted corrections.
- **Production accounting** — `estimate`, `reconcile` and costing hooks that read shared inventory ledger events (receipts and issues) without operating a warehouse UI.
- **Bindery and dispatch** — binding tickets, carton loads, trace stacks and portable `packet` archives for offline verification.
- **Reference tables** — mill paper catalog, signature presets and tolerance matrices exposed through `platepress reference` and the TypeScript API.
