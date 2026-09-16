# Interactive source artwork

## Flatten existing print appearances

```sh
platepress preflight flatten-plan input.pdf flatten-recipe.json
platepress preflight flatten input.pdf flatten-recipe.json print-copy.pdf
```

The recipe requires the `sourceDigest` reported by the scan. Optional `pages` uses the normal page-selection grammar, and `subtypes` can restrict work to annotations such as `Stamp`. The planner selects the normal appearance stream by its active state, transforms its own bounding box through its form matrix, then calculates the placement into the annotation rectangle. A generated Form XObject draws the selected artwork after the source page contents. Shared resource dictionaries are copied before adding new names.

An unresolved appearance stops the default operation. With `unresolved: "keep"`, unresolved annotations stay on their source pages. The planner checks stacking order so moving later annotations into page artwork cannot invert the print order relative to retained earlier annotations. Printable widgets are detached from their page and form tree, preserving unselected sibling widgets. Rotated NoRotate cases, dynamic XFA appearances, signature widgets, conditional or externally blended annotations, and missing appearances require separate handling. This writes a new print copy of the PDF. Rewriting a signed PDF changes its original signed byte ranges.

