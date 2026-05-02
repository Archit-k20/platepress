# Color profile and proof measurements

## Calculate a plate compensation curve

```sh
platepress preflight plate-curve examples/preflight/plate-pull.ti3 examples/preflight/plate-config.json
platepress preflight plate-verify original-pull.ti3 corrected-pull.ti3 examples/preflight/plate-config.json
```

Each channel identifies its nominal tint and measured optical density fields. `zeroFields` excludes patches containing another colorant. The readings must include the substrate, the solid and an intermediate tint under the same measurement conditions. The example black curve therefore excludes its final overprint row. Repeated paper and solid measurements establish the density endpoints. Apparent areas use Murray–Davies with `n=1`, or a supplied empirical Yule–Nielsen factor. See [X-Rite’s densitometry guide](https://www.xrite.com/-/media/xrite/files/literature/l7/l7-000_l7-099/l7-093_understanding_densitometry/l7-093_understanding_densitometry_en.pdf).

The fit weights a tint by its replicate count and pools adjacent decreases to estimate a nondecreasing press response. Each emitted plate setting inverts that fitted response against the desired target. Measurement evidence, residual error and out-of-range observations are retained. A plateau can admit several equivalent inputs. Set `inversePlateau` to `low`, `midpoint` or `high` and inspect the reported interval. Print a second ramp and use `plate-verify` to compare measured absolute errors under the same target.

## Proof spot-ink alternates

```sh
platepress preflight spot-proof artwork.pdf
```

This command inspects Separation and DeviceN declarations in page, pattern, form and font resource dictionaries. Each named colorant gets a single-ink ramp with the remaining tint inputs set to zero. The report shows the alternate-space values, DeviceCMYK total coverage and any disagreement between declarations for the same ink. It records NChannel attributes, printing order and solidities when supplied. These are alternate-space simulations from the source PDF. Physical spot-ink densities require a measured proof.

An optional JSON file can provide `pages`, `ramp`, `comparisonTolerance` and `recipes`. A recipe includes a unique `name` and an `inks` object with named values from zero to one. Every definition that has the requested ink channels is sampled. Unmatched recipes are reported explicitly. The tint evaluator handles linear sampled functions, exponential curves, stitching and bounded calculator functions. Cubic sampled functions receive an issue. Each result follows the PDF function's declared domain, range and channel order. See the [PDF Association's function specifications and errata](https://pdf-issues.pdfa.org/32000-2-2020/clause07.html).

## Check a destination profile

```sh
platepress preflight icc output.icc
platepress preflight icc-sample monitor.icc 0.3 0.2 0.1
platepress preflight icc-probe output.icc A2B1 ink-tuples.json
platepress preflight icc-compare old.icc revised.icc A2B1 ink-tuples.json multilinear
```

`icc` reads the big-endian profile header and tag directory, verifies field boundaries, reports a date or stored ID mismatch and recognizes shared tag data. It decodes descriptions, tone curves, XYZ primaries, named colors, colorant tables, viewing conditions and transform descriptors. Unknown tag types retain their signature and byte range. The reported SHA-256 fingerprints the complete file. The normalized ICC MD5 excludes fields defined by the ICC profile-ID procedure.

`icc-sample` evaluates matrix/TRC RGB and gray profiles with XYZ PCS. A lookup-table profile can be inspected with `icc-probe`. Supply one of the `A2B0` through `A2B2` or `B2A0` through `B2A2` directions and a JSON array of normalized channel tuples. For a four-channel device, a sample list might contain `[[0,0,0,0],[0.5,0,0,0],[0,0,0,1]]`. The result includes stage outputs for each tuple. Supported encodings include classic 8/16-bit LUTs and v4 curve, matrix and CLUT pipelines. The default simplex interpolation visits at most one more grid vertex than the input dimension. Multilinear interpolation visits every contributing corner. `icc-compare` gives signed encoded-channel changes on the supplied tuples. These values are in each tag's native normalized encoding. They do not include a rendering-intent fallback, perceptual metric or conversion between PCS encodings. See the [ICC v4 technical specification](https://www.color.org/specifications/ICC.1-2022-05.pdf).

## Read a measured press wedge

```sh
platepress preflight chart examples/preflight/press-reading.ti3
platepress preflight compare-charts examples/preflight/press-target.ti3 examples/preflight/press-reading.ti3 examples/preflight/proof-tolerance.json
```

The example uses synthetic teaching data. Its black patch reads 4.3 lightness units above target. The neutral-ramp gate identifies the shift even when an overall average obscures it.

The reader accepts line-oriented, CGATS-style ASCII tables with metadata, field declarations, declared row counts, quoted strings and comments. It reports malformed rows with a line number. `chart` takes an optional one-based table number. A measurement policy chooses a sample identifier, color fields and an XYZ white point. `LAB_L`, `LAB_A` and `LAB_B` hold ordinary CIELAB coordinates. Relative `XYZ_X`, `XYZ_Y` and `XYZ_Z` use Y=100 scaling. The default reference white is ICC D50. Provide `xyzWhite` explicitly for a different reference. Convert absolute XYZ readings to relative Y=100 before comparison. For CTI3 display XYZ data, declare `NORMALIZED_TO_Y_100` as `YES` after normalization. See the [ArgyllCMS TI3 format description](https://www.argyllcms.com/doc/ti3_format.html).

`compare-charts` joins readings by ID. The default requires an exact patch set, matching device recipes, comparable declared measurement conditions and unique IDs. A policy may permit an intersection or extra measured patches. `repeats: "average"` averages Lab readings for each ID and measures the maximum distance of an individual reading from that mean. `conditionMismatch: "record"` exposes differing or missing condition metadata in the output. `deviceMismatch: "record"` retains the affected IDs. The report preserves source row numbers even if readings were reordered.

Choose `de76`, `de94-graphic` or `de00`. The default is CIEDE2000 with unit parametric factors. Named groups can apply separate thresholds to selected patches. Overall and group checks support maximum patch difference, mean, 95th percentile, maximum absolute lightness change and repeat spread. Percentiles use linear interpolation between neighboring observations. `ungraded` indicates the absence of tolerance gates. CIEDE2000 verification uses [Sharma, Wu and Dalal's test data](https://hajim.rochester.edu/ece/sites/gsharma/ciede2000/).

## Assess changes under multiple viewing conditions

```sh
platepress preflight compare-spectra target.ti3 measured.ti3 conditions.json
```

Supply reflective patch tables with `SAMPLE_ID` and `SPEC_XXX` wavelength columns expressed as percentages. Spectral start, end and band-count metadata can describe a fractional wavelength grid. Emissive device classes are rejected. Reflectances above 100% are retained. For fluorescent samples, readings under one instrument illuminant may not predict appearance under a different source.

The conditions file is a JSON array. Every condition has a unique `name`, a wavelength `range`, an `illuminant` containing `wavelengths` and relative-power `values`, and an `observer` containing `wavelengths` plus `x`, `y` and `z` matching functions. Wavelengths are in nm. Supply measured or published, compatible illuminant and observer data covering the range. The integrator linearly interpolates these curves, merges their knots with each sample's knots, and integrates the resulting cubic on each subinterval. The perfect reflector under the same condition sets white and normalizes Y to one. Each patch reports spectral RMS error, signed crossings and the CIEDE2000 difference under each supplied condition.
