# Production lot tracing

A production traveler connects paper issued by the stockroom to the actual stacks on press, the gathered books and the customers who received them. Supply the same booklet job used on press, its stock ledger and a traveler with version 1, its plan fingerprint, the stockroom order and chronologically recorded events. Every event has an ID and UTC time. An event that produces a stack also assigns that ID to the stack.

Try `platepress trace pedigree examples/fold-check/job.json examples/trace/ledger.json examples/trace/traveler.json SPRING-01` to follow the example shop delivery back to its mill lot.

`trace deliveries` reconciles named carton tags with the dispatch journal's signed delivery receipts. Supply the physical traveler together with dispatch evidence containing order, job fingerprint, as-of time, shipment, carton contents, deck settings and route journal. The report identifies held, missing or mismatched cartons. It proposes traveler shipping events only for a fully reconciled receipt and suppresses posting when viewing a historical traveler. Setting `completeOrder` also flags physical cartons missing from the dispatch manifest.

| Kind | Inputs | Output |
| --- | --- | --- |
| front | One stockroom issue, sheet ID, good and scrap counts | Front-printed stack in a bin |
| back | Picks from matching front stacks, sheet ID, good and scrap | Duplex stack |
| gather | Signature ordinal, picks of each required duplex form, good and scrap | Gathered signatures |
| bind | Picks of every signature, good and scrap | Bound books |
| transfer | Picks of the same stage and component | Combined stack in its destination bin |
| pack | Picks of bound books and a unique carton tag | Sealed carton |
| inspect | A batch, hold or release decision, and reason | Quality disposition |
| discard | Batch picks and reason | Recorded spoilage |
| ship | Whole carton tags, destination and delivery reference | Delivered copies |

Picks name a batch and a quantity. At assembly, a rejected unit consumes the same complete set of components as a good unit. Every new stack has a bin. Different stockroom issues can feed the same form by producing separate front stacks and combining them later. A returned unprinted sheet reduces the paper remaining on its stock issue.

`trace inventory` reports remaining and held stock at every physical stage. `trace pedigree` follows a single carton backwards through every contributing stack, including the original stockroom lots of reissued returns. `trace recall` propagates a named set of lots or batches through mixed stacks and reports still-available material and delivered cartons by destination. It reports potentially affected copies whenever the operator combined stock from multiple sources. Whole-carton shipping preserves the destination and proof-of-delivery reference.

`trace press-log` projects the traveler onto the aggregate press ledger. It charges gathering waste to every involved form, attributes binding spoilage and shipped copies, and runs the existing press reconciliation on the projected log. Operators can continue to use form-level shortage and revision-recovery tools while retaining the physical lot evidence.

`trace recover OLD_JOB STOCK_LEDGER TRAVELER NEW_JOB RECOVERY` prepares a bin-level recovery ticket for a revised interior. Supply the requested copies and optional eligible bins. Loose duplex and front-only stacks match on physical print hashes. Complete gatherings match on the ordered set of duplex forms. Finished books also require explicit matching cover and binding identifiers. Choose whether to exclude packed stock, preserve whole cartons or permit opening a carton. Whole-carton matching maximizes the number of usable copies within the requested quantity. The report identifies the actual stacks to pick, sheets needing both faces, outstanding binding and quality holds.
