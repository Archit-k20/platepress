# Press and bindery schedules

`schedule plan` assigns work to finite-capacity machines over a bounded horizon. Dates use UTC at minute precision. A calendar combines weekly working shifts and dated openings, then subtracts dated closures. Overnight shifts can contribute to the following day. A shared calendar lets a folder and press work the same shifts with independent machine capacity.

Each operation has an order, product family, unit quantity and eligible machine routes. A route specifies batch size, batch duration and fixed setup. Each machine adds its initial or family-change setup time and can override the duration for a specific ordered family transition. The final partly filled batch still occupies its full duration. Consecutive operations in the same family avoid the changeover while still incurring any route-specific setup.

Predecessors and drying lags define release times. The scheduler selects among eligible operations by due date, priority or shortest running time. It assigns the machine giving the earliest finish, breaking ties by least setup and machine ID. Machine queues grow at the tail. This deterministic dispatch rule can leave gaps and is a practical schedule rather than a global optimum. An operation marked continuous needs one uninterrupted window. For batch-splittable work, each window must accommodate its setup or restart plus at least one complete batch.

```sh
node dist/cli.js schedule plan examples/schedule/day.json
