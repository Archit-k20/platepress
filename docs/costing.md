# Job costing

Run `node dist/cli.js costing estimate examples/fold-check/job.json examples/costing/rates.json 100` for a complete estimate in minor currency units. Each estimate records the input job fingerprint, rate card, yield by form, machine occupancy, charges and sale price.

Set finishing stages in production order. The estimator calculates backwards from deliverable copies. Finishing losses increase the number of complete interiors required. Back makeready and spoilage increase the front-printed sheets required. Front makeready and spoilage increase raw stock usage. Setup materials consume stock and clicks. Setup time already includes running the setup material. Stock charges can use consumed sheets or whole packs, pooled per grade across forms. Machine billing rounds each operation up to the configured minimum and increment. Consumables, labor, external services and overhead remain itemized. Enter monetary rates directly in the minor unit of the chosen currency.

Use `costing breaks JOB RATES QUANTITIES` to compare a JSON list of quantities. Target margin and commission are fractions of net sales. Discount applies to the rounded list price. Each row shows the marginal cost of the additional copies and the net price per copy in thousandths of one minor unit.
