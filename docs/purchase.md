# Paper purchasing

Run `platepress purchase quote examples/purchase/offers.json` to compare a mill and a warehouse for cover and text sheets. The example places the order at the mill's Friday cutoff. Monday is its next dispatch day. One further working day gives a Tuesday arrival. The mill receives both grades in the lowest-cost basket because together they qualify for free freight.

Supply each stock once in the demand list. Quantity and surplus are sheets. Every offer states its pack size, available packs, minimum order and order multiple. Monetary fields use integer minor currency units for the entire request. Volume pricing applies the final tier to all packs. Graduated pricing applies each rate only within its tier. Vendor minima and freight thresholds use goods plus setup charges across all selected grades.

The planner evaluates one offer per grade. It can order additional packs within the surplus limit to qualify for a volume rate or freight waiver. Delivery dates, price validity, acceptable vendors and pack constraints restrict candidates before basket search. The report lists exclusion reasons per stock. A search limit bounds the number of partial selections evaluated. A result marked `limit` may contain the best basket evaluated so far. `optimal` certifies the lowest landed price within those constraints.

Pass a list of `{offer,packs}` selections to `purchase order REQUEST SELECTION` to issue one purchase order per supplier. Issue checks quantities and vendor terms again. Use a unique request ID for each procurement and retain the original order. To source an existing booklet run, `purchase source JOB LEDGER RUN SOURCING` gets its shortages from stockroom allocation. SOURCING contains `terms` (the quote request without demand), `requiredOn` and a sheet `surplusAllowance` per stock.

## Delivery desk

A receiving journal contains an issued `order` and an ordered list of `events`. Every event has a unique `id` and an ISO UTC timestamp `at` to the second.

| Kind | Remaining fields | Effect |
| --- | --- | --- |
| receipt | stock, quantity, lot, bin, deliveryNote, inspection, optional expires | Receives a new physical lot. Inspection accepts `accept` or `hold`. |
| inspect | lot, decision, reason | `accept` releases the whole held lot. `reject` removes it and reopens the corresponding order quantity. |
| refuse | stock, quantity, deliveryNote, reason | Records goods refused at the door. Their replacement stays due. |
| cancel | stock, quantity, reason | Cancels a quantity still due. |
| promise | stock, expected, reason | Revises the expected delivery time of outstanding sheets. |

`purchase desk RECEIVING [UTC]` shows sheet balances, inspection status and accrued order value. `purchase post RECEIVING STOCK_LEDGER` produces an updated stockroom ledger. Replaying the same journal is idempotent. Accommodate genuine delivery events before posting later, unrelated stockroom transactions. Rejected lots must still be in their receiving bin when scrapped.

## Supplier invoices

`purchase match RECEIVING INVOICES` checks invoice lines against accepted deliveries at the invoice timestamp. Each invoice carries id, order, vendor, currency, at, due, lines, freight and total. Each line supplies stock, quantity in sheets, and net in minor units. An invoice with any discrepancy goes on hold. It consumes no released sheets or freight allowance. Matched lines allocate the original goods amount proportionally across partial invoices using cumulative half-up rounding. Setup is payable on the first matched line for each grade. Optional absolute and basis-point tolerances apply to the line net price only. Freight, currency, arithmetic and accepted quantities still reconcile exactly.
