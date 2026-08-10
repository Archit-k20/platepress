import type { Bounds, Matrix } from "./geometry.js";

export type Severity = "error" | "warning" | "info";
export type Evidence = Record<string, string | number | boolean | null>;

export interface Location {
  page: number | null;
  path: string;
  offset?: number;
}
export interface Finding extends Location {
  rule: string;
  severity: Severity;
  message: string;
  evidence: Evidence;
}
export interface AnalysisIssue extends Location {
  code: string;
  message: string;
  incomplete: boolean;
}
export interface PageBoxes {
  media: Bounds;
  crop: Bounds;
  trim: Bounds;
  bleed: Bounds;
  art: Bounds;
  explicitTrim: boolean;
  explicitBleed: boolean;
  explicitArt: boolean;
}
export interface ColorSpace {
  family: string;
  channels: number | null;
  colorants: string[];
  alternate: string | null;
}
export interface ColorUse extends Location {
  space: ColorSpace;
  values: number[] | null;
  purpose: "fill" | "stroke" | "image" | "shading";
  paint: string;
  overprint: boolean;
}
export interface FontDescription {
  subtype: string;
  baseName: string;
  embedded: boolean;
  subset: boolean;
  toUnicode: boolean;
  encoding: string;
  descendants: string[];
}
export interface TextUse extends Location {
  font: FontDescription;
  sizePt: number;
  bytes: number;
  renderingMode: number;
}
export interface ImageUse extends Location {
  width: number;
  height: number;
  bits: number | null;
  mask: boolean;
  softMask: boolean;
  interpolate: boolean;
  filters: string[];
  color: ColorSpace;
  matrix: Matrix;
  bounds: Bounds | null;
  visibleBounds: Bounds | null;
  ppi: { x: number; y: number } | null;
  inline: boolean;
}
export interface StrokeUse extends Location {
  widthPt: number;
  hairline: boolean;
  bounds: Bounds | null;
}
export interface TransparencyUse extends Location {
  fillAlpha: number;
  strokeAlpha: number;
  blendMode: string;
  softMask: boolean;
  group: boolean;
}
export interface AnnotationFact {
  subtype: string;
  printable: boolean;
  hidden: boolean;
  appearance: boolean;
  rect: Bounds | null;
}
export interface OutputIntent {
  subtype: string;
  identifier: string | null;
  info: string | null;
  profile: boolean;
  profileChannels: number | null;
}
export interface PageFacts {
  number: number;
  boxes: PageBoxes;
  unit: number;
  rotation: number;
  display: { width: number; height: number };
  annotations: AnnotationFact[];
  colors: ColorUse[];
  fonts: TextUse[];
  images: ImageUse[];
  strokes: StrokeUse[];
  transparency: TransparencyUse[];
  issues: AnalysisIssue[];
  operations: number;
  paints: number;
  formCalls: number;
  contentBytes: number;
  pathBounds: Bounds | null;
}
export interface PreflightFacts {
  format: 1;
  sha256: string;
  sizeBytes: number;
  headerVersion: string | null;
  catalogVersion: string | null;
  pageCount: number;
  title: string | null;
  producer: string | null;
  outputIntents: OutputIntent[];
  pages: PageFacts[];
  issues: AnalysisIssue[];
}
export interface PreflightReport {
  format: 1;
  facts: PreflightFacts;
  profile: string;
  policyId: string;
  findings: Finding[];
  counts: Record<Severity, number>;
  complete: boolean;
  pass: boolean;
}
export interface AnalysisLimits {
  maxBytes: number;
  maxPages: number;
  maxDecodedBytesPerPage: number;
  maxOperatorsPerPage: number;
  maxFormDepth: number;
}
export const defaultLimits: AnalysisLimits = {
  maxBytes: 256 * 1024 * 1024,
  maxPages: 4096,
  maxDecodedBytesPerPage: 32 * 1024 * 1024,
  maxOperatorsPerPage: 250_000,
  maxFormDepth: 32,
};
