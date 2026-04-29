# Embedded fonts and glyph coverage

```sh
platepress preflight fonts brochure.pdf font-options.json
platepress preflight sfnt headings.ttf "Front cover — ½"
```

`fonts` inventories font declarations in page resources, forms, patterns, soft-mask groups and annotation appearances. Each record reports resource locations, its PDF encoding, embedding information, descendants, width tables and ToUnicode mapping. The `scan` command complements this inventory by recording actual painting uses. Repeated references to the same PDF font share one inventory record.

The options file accepts `pages`, `text`, `encodedHex`, `metricCodes` and `maximumProgramBytes`. The three sample inputs answer different questions.

| Input | Interpretation |
| --- | --- |
| `text` | Unicode scalars to look up in each embedded OpenType program's preferred Unicode cmap |
| `encodedHex` | Original PDF character-code bytes to translate through each font's ToUnicode table |
| `metricCodes` | Numeric simple-font codes or CIDs for querying PDF advance widths |

An input character code can map to several Unicode scalars, such as a ligature. A PDF CID can differ from the embedded program's glyph index. For Type 0 fonts with a custom encoding, derive the CIDs with the corresponding encoding CMap before looking up PDF metrics. Horizontal and vertical CID widths report the origin and displacement specified by explicit ranges or defaults. Simple fonts without widths or a MissingWidth retain unknown advance values.

ToUnicode handling supports single entries, consecutive Unicode string ranges and arrays, multibyte code spaces and UTF-16BE surrogate pairs. Results distinguish valid mappings, unmapped codes, bytes outside codespace and invalid Unicode destinations. External `usecmap` references appear as required bases. The audit decodes local mappings and reads no external files to satisfy missing bases.

SFNT inspection reads individual TrueType/OpenType faces and explicitly selected faces in TrueType collections. It validates table bounds and checksums, chooses naming entries and reads font design metrics, variation axes, Unicode cmaps and OS/2 embedding flags. For requested scalars in TrueType-outline fonts, it inspects contour data, compound components, referenced glyph closure and horizontal metrics. CFF outlines and non-SFNT embedded programs receive only the supported metadata or an issue. Bitmap strikes, shaping substitutions, hint execution and variation interpolation are outside the sample glyph check. Embedding flags are reported as stored bits. The binary layouts are documented in the [OpenType specification](https://learn.microsoft.com/en-us/typography/opentype/spec/otff) and the [TrueType glyph table specification](https://learn.microsoft.com/en-us/typography/opentype/spec/glyf).
