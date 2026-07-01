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
    else if (img.visibleBounds) {
      const min = img.mask ? p.minimumMaskPpi : p.minimumPpi;
      if (Math.min(img.ppi.x, img.ppi.y) < min)
        issue(
          img,
          "image-density",
          "warning",
          "Placed image density falls below the profile threshold",
          {
            ppiX: img.ppi.x,
            ppiY: img.ppi.y,
            minimumPpi: min,
            pixelWidth: img.width,
            pixelHeight: img.height,
          }
        );
    }
    if (!img.mask && img.bits !== null && img.bits < p.minimumImageBits)
      issue(
        img,
        "image-bit-depth",
        "warning",
        "Image has fewer bits per component than requested",
        { bits: img.bits, minimumBits: p.minimumImageBits }
      );
    if (img.interpolate) issue(img, "interpolated-image", "info", "Image requests interpolation");
    if (img.softMask) issue(img, "image-mask", "info", "Image has a soft opacity mask");
  }
  for (const tr of page.transparency)
    issue(tr, "transparency", "info", "Content uses PDF transparency", {
      fillAlpha: tr.fillAlpha,
      strokeAlpha: tr.strokeAlpha,
      mode: tr.blendMode,
      softMask: tr.softMask,
      group: tr.group,
    });
  for (const use of page.colors) {
    const { family, colorants, alternate } = use.space;
    if (["Unknown", "Cyclic"].includes(family))
      issue(use, "unknown-color", "warning", "Could not resolve painted color space", {
        purpose: use.purpose,
      });
    if (p.allowedColorSpaces && !p.allowedColorSpaces.includes(family)) {
      issue(use, "color-space", "warning", "Painted color space is outside the allowed list", {
        family,
        purpose: use.purpose,
      });
    }
    if (
      p.allowedColorSpaces &&
      family === "Indexed" &&
      alternate &&
      !p.allowedColorSpaces.includes(alternate)
    ) {
      issue(
        use,
        "process-ink",
        "warning",
        "Indexed color uses a base color space outside the allowed list",
        { base: alternate }
      );
    }
    for (const ink of colorants) {
      if (ink === "All")
        issue(
          use,
          "registration-color",
          "warning",
          "Artwork uses the all-plates registration color",
          { purpose: use.purpose }
        );
      else if (ink !== "None" && p.allowedSpotColors && !p.allowedSpotColors.includes(ink)) {
        issue(
          use,
          "spot-color",
          "warning",
          "Painted spot color is outside the stock's approved inks",
          { ink }
        );
      }
    }
    if (family === "DeviceCMYK" && use.values?.length === 4) {
      const coverage = use.values.reduce((sum, v) => sum + Math.min(1, Math.max(0, v)) * 100, 0);
      if (coverage > p.maximumInkPercent)
        issue(use, "ink-coverage", "warning", "CMYK paint exceeds the direct ink-coverage limit", {
          percent: coverage,
          maximum: p.maximumInkPercent,
        });
      if (use.overprint && coverage === 0)
        issue(use, "white-overprint", "warning", "Zero-ink CMYK paint has overprint enabled", {
          purpose: use.purpose,
        });
    }
  }
}
export function evaluatePreflight(
  facts: PreflightFacts,
  profile: unknown = "production"
): PreflightReport {
  const p = parseProfile(profile),
    findings: Finding[] = [];
  const counts = { error: 0, warning: 0, info: 0 };
  const issue: Issue = (at, rule, defaultSeverity, message, evidence = {}) => {
    const severity = p.overrides[rule] ?? defaultSeverity;
    if (severity === "off") return;
    const location: Location = { page: at.page, path: at.path };
    if (at.offset !== undefined) location.offset = at.offset;
    findings.push({ ...location, severity, rule, message, evidence });
    counts[severity]++;
  };
  if (p.maxPages !== null && facts.pageCount > p.maxPages)
    issue(document, "page-count", "error", "Document exceeds the page limit", {
      pages: facts.pageCount,
      limit: p.maxPages,
    });
  if (p.maxBytes !== null && facts.sizeBytes > p.maxBytes)
    issue(document, "document-size", "error", "Document exceeds the byte limit", {
      bytes: facts.sizeBytes,
      limit: p.maxBytes,
    });
  if (p.requireOutputIntent && !facts.outputIntents.length)
    issue(document, "missing-output-intent", "warning", "Document lacks an output intent");
  if (p.requireOutputProfile && !facts.outputIntents.some((i) => i.profile))
    issue(
      document,
      "missing-output-profile",
      "warning",
      "No output intent embeds a destination profile"
    );
  let complete = true;
  for (const source of [...facts.issues, ...facts.pages.flatMap((pg) => pg.issues)]) {
    if (source.incomplete) complete = false;
    issue(
      source,
      source.incomplete ? "analysis-incomplete" : "malformed-content",
      source.incomplete ? "error" : "warning",
      source.message,
      { code: source.code }
    );
  }
  for (const page of facts.pages) {
    geometryRules(page, p, facts.pages[0], issue);
    artRules(page, p, issue);
  }
  return {
    format: 1,
    facts,
    profile: p.name,
    policyId: preflightPolicyId(p),
    findings,
    counts,
    complete,
    pass: counts.error === 0 && complete,
  };
}
export async function preflightPdf(
  bytes: Uint8Array,
  profile?: unknown,
  options?: import("./analyze.js").ScanOptions
) {
  const { analyzePdf } = await import("./analyze.js");
  return evaluatePreflight(await analyzePdf(bytes, options), profile);
}
