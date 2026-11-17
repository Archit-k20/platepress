import {
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFDict,
  concatTransformationMatrix,
  pushGraphicsState,
  popGraphicsState,
} from "pdf-lib";
import { pt } from "../geometry.js";
import { calibrate, type Calibration } from "./fit.js";
import { inverse, compose, describe, project, stats } from "./affine.js";
import { registrationTarget } from "./target.js";

export function compareRegistration(target: unknown, first: unknown, second: unknown) {
  const a = calibrate(target, first),
    b = calibrate(target, second);
  if (a.face !== b.face) throw new Error("Compare measurements on the same face");
  const motion = compose(b.forward, inverse(a.forward));
  const displacements = registrationTarget(target).marks.map((mark) => {
    const from = project(a.forward, mark),
      to = project(b.forward, mark),
      dx = to.x - from.x,
      dy = to.y - from.y;
    return { id: mark.id, dx, dy, distance: Math.hypot(dx, dy) };
  });
  return {
    fingerprint: a.fingerprint,
    face: a.face,
    motion,
    parameters: describe(motion),
    displacements,
    change: stats(displacements.map((d) => d.distance)),
    rmsBefore: a.errors.rms,
    rmsAfter: b.errors.rms,
  };
}
export async function compensatePdf(bytes: Uint8Array, target: unknown, samples: unknown[]) {
  if (samples.length < 1 || samples.length > 2)
    throw new Error("Provide one or two face measurements");
  const profiles = new Map<string, Calibration>();
  for (const sample of samples) {
    const profile = calibrate(target, sample);
    if (!profile.accepted) throw new Error("Calibration rejected: " + profile.reasons.join(", "));
    if (profiles.has(profile.face)) throw new Error("Duplicate face calibration");
    profiles.set(profile.face, profile);
  }
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  const duplex = registrationTarget(target).duplex;
  for (const [i, page] of doc.getPages().entries()) {
    const profile = profiles.get(duplex && i % 2 ? "back" : "front");
    if (!profile) continue;
    const box = page.getMediaBox();
    if (
      Math.abs(pt(profile.width) - box.width) > 0.05 ||
      Math.abs(pt(profile.height) - box.height) > 0.05
    )
      throw new Error("PDF media dimensions differ from calibration target on page " + (i + 1));
    if (
      page.getRotation().angle % 360 !== 0 ||
      (page.node.lookupMaybe(PDFName.of("UserUnit"), PDFNumber)?.asNumber() ?? 1) !== 1
    )
      throw new Error("Normalize source rotation and UserUnit before compensation");
    const annotations = page.node.Annots();
    for (let n = 0; annotations && n < annotations.size(); n++) {
      const flags =
        annotations.lookup(n, PDFDict).lookupMaybe(PDFName.of("F"), PDFNumber)?.asNumber() ?? 0;
      if (flags & 4 && !(flags & 3))
        throw new Error("Flatten printable annotations before compensation");
    }
    if (!page.node.Contents()) continue;
    const m = profile.correction;
    const dx = pt(m.tx) + box.x - m.a * box.x - m.c * box.y,
      dy = pt(m.ty) + box.y - m.b * box.x - m.d * box.y;
    const before = doc.context.register(
      doc.context.contentStream([
        pushGraphicsState(),
        concatTransformationMatrix(m.a, m.b, m.c, m.d, dx, dy),
      ])
    );
    const after = doc.context.register(doc.context.contentStream([popGraphicsState()]));
    page.node.normalize();
    page.node.wrapContentStreams(before, after);
  }
  return doc.save({ addDefaultPage: false });
}
