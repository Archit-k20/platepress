# Press and bindery schedules

`schedule plan` assigns work to finite-capacity machines over a bounded horizon. Dates use UTC at minute precision. A calendar combines weekly working shifts and dated openings, then subtracts dated closures. Overnight shifts can contribute to the following day. A shared calendar lets a folder and press work the same shifts with independent machine capacity.

Each operation has an order, product family, unit quantity and eligible machine routes. A route specifies batch size, batch duration and fixed setup. Each machine adds its initial or family-change setup time and can override the duration for a specific ordered family transition. The final partly filled batch still occupies its full duration. Consecutive operations in the same family avoid the changeover while still incurring any route-specific setup.

Predecessors and drying lags define release times. The scheduler selects among eligible operations by due date, priority or shortest running time. It assigns the machine giving the earliest finish, breaking ties by least setup and machine ID. Machine queues grow at the tail. This deterministic dispatch rule can leave gaps and is a practical schedule rather than a global optimum. An operation marked continuous needs one uninterrupted window. For batch-splittable work, each window must accommodate its setup or restart plus at least one complete batch.

```sh
node dist/cli.js schedule plan examples/schedule/day.json
node dist/cli.js schedule load examples/schedule/day.json 60
node dist/cli.js schedule export examples/schedule/day.json dispatch.csv
```

An unscheduled operation records insufficient capacity or its failed predecessors. The independent verifier checks precedence, machine overlap, calendar membership, material changeovers, restart timing, unit conservation and full-batch durations in an externally supplied proposal. Load reports clip segments at bucket boundaries; closed time does not enter utilization. Compare schedules after a capacity or volume change to see which orders move.

Use `schedule route JOB PROFILE` to derive front, reverse, fold and bind operations from a booklet plan. Supply machine routes for the four stages, the order ID and desired copies. A reprint can list existing unselected forms already available. Binding is included only once all forms are either scheduled or explicitly on hand.

## Shop travelers and recovery

`schedule actual SPEC JOURNAL UTC` reconstructs production from completed work intervals known at the requested UTC minute. The journal contains version 1 and entries of kind `book` or `void`. A booking gives an ID, recording time and work with operation, machine, start, end, good units, scrap, optional setup minutes and crew. A void names an earlier entry and gives a reason. An operator can void an incorrect ticket and record its replacement at the same recording time. Work must respect release, drying lags, available routes and exclusive use of machines and crew. Work outside calendar hours is counted explicitly. Payroll export produces employee tickets for the costing time book.

`schedule recover SPEC JOURNAL CHANGES` starts a forecast at the specified `asOf`, subtracts accepted output, preserves completed predecessor lags and applies machine outages and revised release times. A partially finished operation needs a new setup on resumption. The latest booked material family determines the machine changeover. The output includes a standalone revised specification for the independent verifier.

`schedule pressure SPEC` traces how much elapsed delay can propagate along the existing order of work before a deadline or horizon is breached. Negative slack measures an existing miss. Later availability windows can further restrict physical rescheduling. `schedule capacity SPEC SCENARIOS` reruns dispatch with chosen machine openings, outages, speed changes, release delays or priority rules. It reports newly feasible and displaced operations, changes in finish times and the resulting tardiness.
