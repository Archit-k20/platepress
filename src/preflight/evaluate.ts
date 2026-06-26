import { contains, type Bounds } from "./geometry.js";
import { preflightPolicyId } from "./fingerprint.js";
import { parseProfile, type RuleName, type PreflightProfile } from "./profile.js";
import type {
  Evidence,
  Finding,
  Location,
  PageFacts,
  PreflightFacts,
  PreflightReport,
  Severity,
} from "./model.js";

type Issue = (
  at: Location,
  rule: RuleName,
  sev: Severity,
  message: string,
  data?: Evidence
) => void;
const document: Location = { page: null, path: "document" };
function validBox(b: Bounds) {
  return (
    [b.left, b.right, b.top, b.bottom].every(Number.isFinite) &&
    b.right > b.left &&
    b.top > b.bottom
  );
}
function sameDimension(a: number, b: number, tolerance: number) {
  return Math.abs(a - b) <= tolerance;
}
function geometryRules(
  page: PageFacts,
  p: PreflightProfile,
  first: PageFacts | undefined,
  issue: Issue
) {
  const at = { page: page.number, path: "page" },
    t = p.boxTolerancePt,
    boxes = page.boxes;
  if (page.unit !== 1)
    issue(at, "unsupported-user-unit", "error", "Platepress requires unit-scale PDF coordinates", {
      unit: page.unit,
    });
  if (!Number.isInteger(page.rotation) || page.rotation % 90 !== 0)
    issue(at, "invalid-rotation", "error", "Page rotation is not a quarter turn", {
      rotation: page.rotation,
    });
  for (const key of ["media", "crop", "trim", "bleed", "art"] as const) {
    const b = boxes[key],
      scope = { ...at, path: "page/" + key };
    if (!validBox(b)) {
      issue(scope, "invalid-page-box", "error", "Page box has no positive printable area");
      continue;
    }
    if (key !== "media" && !contains(boxes.media, b, t))
      issue(scope, "box-outside-media", "error", "Page box extends beyond MediaBox");
  }
  if (!contains(boxes.crop, boxes.trim, t))
    issue(at, "trim-outside-crop", "error", "TrimBox extends beyond CropBox");
  if (!contains(boxes.crop, boxes.bleed, t))
    issue(at, "bleed-outside-crop", "warning", "BleedBox extends beyond CropBox");
  if (p.explicitTrim && !boxes.explicitTrim)
    issue(at, "explicit-trim", "warning", "Job calls for an explicit TrimBox");
  const edges = {
    left: boxes.trim.left - boxes.bleed.left,
    right: boxes.bleed.right - boxes.trim.right,
    top: boxes.bleed.top - boxes.trim.top,
    bottom: boxes.trim.bottom - boxes.bleed.bottom,
  };
  for (const [edge, actual] of Object.entries(edges)) {
    if (actual + t < p.minimumBleedPt)
      issue(
        { ...at, path: "page/bleed/" + edge },
        "insufficient-bleed",
        "warning",
        "Declared bleed does not reach the required margin",
        { edge, availablePt: actual, requiredPt: p.minimumBleedPt }
      );
  }
  const { width, height } = page.display;
  if (p.expectedTrim) {
    const e = p.expectedTrim;
    const normal = sameDimension(width, e.width, t) && sameDimension(height, e.height, t);
    const turned =
      e.allowQuarterTurn && sameDimension(width, e.height, t) && sameDimension(height, e.width, t);
    if (!normal && !turned)
      issue(at, "unexpected-trim", "error", "Displayed trim differs from requested format", {
        widthPt: width,
        heightPt: height,
        expectedWidthPt: e.width,
        expectedHeightPt: e.height,
      });
  }
  if (p.uniformTrim === "match-first" && first && page !== first) {
    if (
      !sameDimension(width, first.display.width, t) ||
      !sameDimension(height, first.display.height, t)
    ) {
      issue(at, "inconsistent-trim", "warning", "Trim differs from the first inspected page", {
        widthPt: width,
        heightPt: height,
        firstPage: first.number,
      });
    }
  }
}
function artRules(page: PageFacts, p: PreflightProfile, issue: Issue) {
  const at = { page: page.number, path: "page" };
  if (page.paints === 0 && page.issues.every((i) => !i.incomplete))
    issue(at, "empty-page", "info", "Page contains no recognized visible painting operations");
  for (const [index, annotation] of page.annotations.entries()) {
    if (annotation.printable)
      issue(
        { ...at, path: "annotation/" + (index + 1) },
        "printable-annotation",
        "error",
        "Printable annotation needs flattening before imposing",
        { subtype: annotation.subtype, appearance: annotation.appearance }
      );
  }
  for (const font of page.fonts) {
    if (!font.font.embedded)
      issue(
        font,
        "font-unembedded",
        "warning",
        "Painted text references a font without an embedded program",
        { name: font.font.baseName, subtype: font.font.subtype }
      );
    if (p.requireUnicode && !font.font.toUnicode)
      issue(font, "font-no-unicode", "warning", "Painted text has no ToUnicode mapping", {
        name: font.font.baseName,
      });
    if (font.renderingMode === 3 || font.renderingMode === 7)
      issue(font, "hidden-text", "info", "Text shows no direct marks in this rendering mode", {
        mode: font.renderingMode,
        bytes: font.bytes,
      });
    else if (font.sizePt < p.minimumTextPt)
      issue(
        font,
        "small-text",
        "warning",
        "Transformed text size falls below the profile threshold",
        { sizePt: font.sizePt, minimumPt: p.minimumTextPt }
      );
  }
  for (const stroke of page.strokes) {
    if (stroke.hairline) issue(stroke, "hairline", "warning", "Device-dependent zero-width stroke");
    else if (stroke.widthPt < p.minimumStrokePt)
      issue(
        stroke,
        "thin-stroke",
        "warning",
        "Minimum transformed stroke width is below the profile threshold",
        { widthPt: stroke.widthPt, minimumPt: p.minimumStrokePt }
      );
  }
  for (const img of page.images) {
    if (!img.ppi)
      issue(img, "image-transform", "warning", "Placed image has a degenerate transform", {
        pixelWidth: img.width,
        pixelHeight: img.height,
      });
