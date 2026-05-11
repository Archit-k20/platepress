# Registration measurement and PDF compensation

`calibration print` creates a numbered grid of circular fiducials. Use the exact target stock size and actual-size output. The target manifest gives mark centers in micrometres from the lower-left corner. Both target faces are viewed head-up. Measure the displacement at the press or scan the print into a P2 or P5 grayscale PGM.

```sh
node dist/cli.js calibration target examples/calibration/target.json
node dist/cli.js calibration print examples/calibration/target.json registration.pdf
```

`measure SPEC IMAGE OPTIONS` locates filled marks and returns a `sample` plus missing or ambiguous detections. Supply the face and a positive search radius in micrometres. By default the image covers the entire sheet. An optional frame specifies the scanned rectangle by its left, bottom, width and height. Explicit mirror settings describe how the sheet was scanned. Images should have adequate contrast, at least three pixels across the mark diameter, and include the region around each requested mark. The scanner's own geometric errors contribute to the measurement.

`fit SPEC SAMPLE` accepts the target fingerprint, face and measured mark positions. Choose translation, similarity (uniform scale with rotation), or a full affine fit. Provide optional positive observation weights. Robust rejection uses a specified radial distance and deterministic consensus followed by least-squares refitting. The report gives excluded marks, missing marks, signed residuals, fit RMS, estimated sheet travel, and coverage as the fraction of the target grid inside the retained marks' convex hull. Fit error and travel limits are in micrometres. A reflected transform or a failed quality threshold makes the profile ineligible for compensation.

`drift SPEC BEFORE AFTER` compares two calibration samples from the same face in physical coordinates. `correct SPEC SOURCE.pdf SAMPLES OUTPUT.pdf` recomputes each fit, then applies its inverse about each page's MediaBox origin. Supply an array containing measurements for one or both faces. For a duplex target the first PDF page is a front and alternate pages are backs. Faces without a supplied sample are preserved. Normalize page rotation and user units and flatten printable annotations before correction. Validate the actual corrected print with a fresh physical proof.
