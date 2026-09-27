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
