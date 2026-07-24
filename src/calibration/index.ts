export { registrationTarget, renderRegistrationTarget, type RegistrationTarget } from "./target.js";
export { calibrate, type Calibration } from "./fit.js";
export { measureScan, parsePgm, otsuThreshold, type GrayImage } from "./raster.js";
export { compareRegistration, compensatePdf } from "./compensate.js";
export {
  project,
  compose,
  inverse,
  describe,
  fitAffine,
  type Affine,
  type Correspondence,
  type Point,
  type FitMode,
} from "./affine.js";
