import type { Job, Stock } from "./job.js";

export interface ContentPage {
  kind: "content";
  section: string;
  ordinal: number;
  source: string;
  page: number;
}
export interface BlankPage {
  kind: "blank";
  reason: "section-start" | "leaf-end" | "fold-padding";
}
export type Page = ContentPage | BlankPage;
export interface Panel {
  page: Page;
  x: number;
  y: number;
  shiftX: number;
  rotation: 0 | 180;
}
export type Face = [Panel, Panel];
export interface Sheet {
  id: string;
  stock: string;
  signature: number;
  depth: number;
  width: number;
  height: number;
  front: Face;
  back: Face;
  frontHash: string;
  backHash: string;
  printHash: string;
}
export interface Signature {
  number: number;
  stock: string;
  firstFolio: number;
  pages: number;
  sheetIds: string[];
}
export interface Plan {
  version: 1;
  jobId: string;
  fingerprint: string;
  trim: Job["trim"];
  fit: Job["fit"];
  signatures: Signature[];
  sheets: Sheet[];
  contentPages: number;
  blankPages: number;
}
export interface Gathering {
  stock: Stock;
  pages: Page[];
  // A boundary is the number of logical pages before a potential cut.
  forbiddenCuts: Set<number>;
}
