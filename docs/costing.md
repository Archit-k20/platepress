# Job costing

Run `node dist/cli.js costing estimate examples/fold-check/job.json examples/costing/rates.json 100` for a complete estimate in minor currency units. Each estimate records the input job fingerprint, rate card, yield by form, machine occupancy, charges and sale price.

Set finishing stages in production order. The estimator calculates backwards from deliverable copies. Finishing losses increase the number of complete interiors required. Back makeready and spoilage increase the front-printed sheets required. Front makeready and spoilage increase raw stock usage. Setup materials consume stock and clicks. Setup time already includes running the setup material. Stock charges can use consumed sheets or whole packs, pooled per grade across forms. Machine billing rounds each operation up to the configured minimum and increment. Consumables, labor, external services and overhead remain itemized. Enter monetary rates directly in the minor unit of the chosen currency.

Use `costing breaks JOB RATES QUANTITIES` to compare a JSON list of quantities. Target margin and commission are fractions of net sales. Discount applies to the rounded list price. Each row shows the marginal cost of the additional copies and the net price per copy in thousandths of one minor unit.

## Actual costs

`costing timecards TIME_BOOK` processes work intervals on named machines. UTC minute timestamps and a shop's fixed offset define local payroll days and week boundaries. Tickets can contain overlapping meal breaks, which are merged. Machine occupancy is exclusive for the entire ticket. Crew members can work on another machine during a recorded break. Daily and weekly overtime use the higher applicable multiplier and are calculated across orders. Wages are rounded once per employee and ticket. Supply the full payroll period when billing jobs that straddle an overtime threshold.

`costing issues STOCK_LEDGER VALUATION` values net issued sheets after linked returns. Supply the order and a lot-price list with minor units per specified sheet count. Reissued returns can inherit the originating lot price. `costing variance` expects actual charges with the same stage, resource, category and unit basis as the estimate. The report splits each difference into a usage component at the estimated rate and a rate component at observed usage. Jobs charged by whole packs and jobs valued by consumed sheets retain their distinct bases. Use `costing pool` to distribute shared run charges by jobs, forms, saleable impressions, gross impressions or printed area. Remainder allocation preserves the exact total.

## Customer quote

`costing quote JOB RATES TERMS` creates a customer document listing quantity options, deposit and remaining balance. Terms specify the quote ID, customer, description, issue and expiration times, revision number, quantities and deposit percentage in basis points. Revisions include the digest of the document they replace. A digest verifies the recorded contents and revision chain.

`costing desk JOURNAL UTC` replays issue, withdraw, accept, deposit and refund events at the requested instant. Acceptance identifies a quoted quantity, customer PO and current document digest. Deposit events use a unique receipt reference. Refunds reference the receipt they reverse. The resulting gross balance and outstanding deposit determine when the job is released for production.
