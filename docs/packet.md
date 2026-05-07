# Press handoff packets

A Platepress handoff packet is a POSIX tar archive. It carries the press PDF, portable job, order request, bindery ticket, a register linking each PDF page to its physical form, and a manifest. The manifest records byte counts and SHA-256 digests. Add optional proofs by sheet ID, a paper estimate under `run`, or source PDFs using `originals: true`. A selection restricts both the press PDF and its production records.

```sh
node dist/cli.js packet pack examples/fold-check/job.json examples/packet/order.json spring.tar
node dist/cli.js packet verify spring.tar
node dist/cli.js packet rebuild spring.tar
```

The first command prints the manifest digest after publishing the finished file. Retain that digest with the order. Supplying it after the packet path during verification or rebuilding also checks the release identity. Verification checks the archive inventory, member contents, planned form identities, page boxes and derived production records. A rebuild uses the embedded original PDFs and compares the rendered bytes to the handed-off press PDF. Source filenames inside the archive are portable and deterministic. A packet without originals still supports ordinary verification. A recipient can open the tar with a standard archive reader.

`packet compare PREVIOUS.tar REVISED.tar` verifies both packets, then compares their original sources, selected forms, PDF page positions and material estimates. When printable faces change, the result includes a sheet selection bound to the revised fingerprint. A moved PDF page retains its sheet identity, so changing the selected subset alone does not trigger a reprint of identical retained forms.
