# Interactive source artwork

## Flatten existing print appearances

```sh
platepress preflight flatten-plan input.pdf flatten-recipe.json
platepress preflight flatten input.pdf flatten-recipe.json print-copy.pdf
```

The recipe requires the `sourceDigest` reported by the scan. Optional `pages` uses the normal page-selection grammar, and `subtypes` can restrict work to annotations such as `Stamp`. The planner selects the normal appearance stream by its active state, transforms its own bounding box through its form matrix, then calculates the placement into the annotation rectangle. A generated Form XObject draws the selected artwork after the source page contents. Shared resource dictionaries are copied before adding new names.

An unresolved appearance stops the default operation. With `unresolved: "keep"`, unresolved annotations stay on their source pages. The planner checks stacking order so moving later annotations into page artwork cannot invert the print order relative to retained earlier annotations. Printable widgets are detached from their page and form tree, preserving unselected sibling widgets. Rotated NoRotate cases, dynamic XFA appearances, signature widgets, conditional or externally blended annotations, and missing appearances require separate handling. This writes a new print copy of the PDF. Rewriting a signed PDF changes its original signed byte ranges.

An imposed sheet may need a printable form appearance, a visible diagram layer or a link to a separately supplied insert. Use the document inspection commands to identify those dependencies before accepting a source file.

```sh
platepress preflight navigation manual.pdf
platepress preflight fields proof-form.pdf
platepress preflight layers technical-artwork.pdf
```

`navigation` resolves explicit page destinations, both forms of catalog destination dictionaries, outline entries and link annotations. Local destinations carry physical page numbers and page labels. Remote links preserve their stated file and destination. Outline traversal checks parent, previous, last-sibling and cycle consistency. A URI is presented as data. The lookup reads the current PDF only.

`fields` walks the AcroForm hierarchy using inherited field types, flags, values and widths where applicable. Widget entries are reconciled against actual page annotation arrays. Printable widgets need usable normal appearances, including an active state for state dictionaries. The report also identifies required empty fields, out-of-list choice values, orphan widgets and radio-group conflicts. Password field values are suppressed. XFA presence is reported separately. Inspecting an XFA document's AcroForm dictionary does not evaluate its XFA layout.

`layers` evaluates the default optional-content configuration in its print scenario. The optional scenario JSON selects `event` (`Print`, `View` or `Export`), a named `configuration`, physical `pages` and group `overrides`. Group IDs come from the inventory, allowing same-named layers to be distinguished. An `initial` list supplies states for configurations using `Unchanged`. An override has the form `{"group":2,"state":"on"}`. Radio-group and lock rules constrain overrides.

The layer report counts explicit painting operators under each resulting state, traces form and marked-content boundaries and reconciles annotation flags. A group can be `unknown` if the scenario lacks its prior state or a usage category depends on language, zoom or viewer context. Paint counts include text-show and path operators even when their marks are clipped or transparent. The layer pass has no renderer. Resources are traversed for analysis without executing PDF actions.
