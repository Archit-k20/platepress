import { PDFDict, PDFName, PDFStream } from "pdf-lib";
import {
  ContentReader,
  nameOperand,
  type Operator,
  type Operand,
  type DictToken,
} from "./content.js";
import {
  concat,
  finiteMatrix,
  identity,
  imageDensity,
  intersection,
  transform,
  transformedBox,
  union,
  type Bounds,
  type Matrix,
} from "./geometry.js";
import {
  asDict,
  asName,
  boolAt,
  boxFrom,
  dictAt,
  elements,
  entry,
  filters,
  nameAt,
  numberAt,
  numbers,
  resource,
  streamBytes,
} from "./objects.js";
import { basicColor, describeColor, describeFont } from "./resources.js";
import { PathExtents } from "./path-extents.js";
import type { AnalysisLimits, ColorSpace, FontDescription, Location, PageFacts } from "./model.js";

interface Ink {
  color: ColorSpace;
  values: number[] | null;
  overprint: boolean;
}
interface GraphicsState {
  matrix: Matrix;
  // box bounds are conservative for paths that are not axis-aligned rectangles.
  clipping: Bounds | null;
  fill: Ink;
  stroke: Ink;
  width: number;
  font: FontDescription | null;
  fontSize: number;
  textMode: number;
  fillAlpha: number;
  strokeAlpha: number;
  blendMode: string;
  mask: boolean;
}
function ink(resources: PDFDict | undefined): Ink {
  return {
    color: describeColor(PDFName.of("DeviceGray"), resources),
    values: [0],
    overprint: false,
  };
}
function copy(state: GraphicsState): GraphicsState {
  return { ...state, fill: { ...state.fill }, stroke: { ...state.stroke } };
}
const exactlyNumbers = (args: Operand[], count: number): args is number[] =>
  args.length === count && args.every((a) => typeof a === "number");
const effectiveScale = (m: Matrix) => {
  const sum = m[0] * m[0] + m[1] * m[1] + m[2] * m[2] + m[3] * m[3];
  const determinant = m[0] * m[3] - m[1] * m[2];
  // sigma_min = |det|/sigma_max remains stable for slender transforms.
  const major = Math.sqrt(
    (sum + Math.sqrt(Math.max(0, sum * sum - 4 * determinant * determinant))) / 2
  );
  return major ? Math.abs(determinant) / major : 0;
};

export class PageScanner {
  private readonly active = new Set<PDFStream>();
  private readonly fonts = new WeakMap<PDFDict, FontDescription>();
  private readonly decoded = new WeakMap<PDFStream, Uint8Array>();
  constructor(
    private readonly page: PageFacts,
    private readonly limits: AnalysisLimits
  ) {}
  private issue(at: Location, code: string, message: string, incomplete = false) {
    this.page.issues.push({ ...at, code, message, incomplete });
  }
  private decode(stream: PDFStream): Uint8Array {
    const previous = this.decoded.get(stream);
    if (previous) return previous;
    const bytes = streamBytes(stream, this.limits.maxDecodedBytesPerPage - this.page.contentBytes);
    this.page.contentBytes += bytes.length;
    this.decoded.set(stream, bytes);
    return bytes;
  }
  scan(streams: PDFStream[], resources: PDFDict | undefined) {
    const state: GraphicsState = {
      matrix: [this.page.unit, 0, 0, this.page.unit, 0, 0],
      clipping: this.page.boxes.crop,
      fill: ink(resources),
      stroke: ink(resources),
      width: 1,
      font: null,
      fontSize: 0,
      textMode: 0,
      fillAlpha: 1,
      strokeAlpha: 1,
      blendMode: "Normal",
      mask: false,
    };
    try {
      const chunks = streams.map((s) => this.decode(s));
      const content =
        chunks.length === 1
          ? chunks[0]
          : Buffer.concat(chunks.flatMap((bytes) => [bytes, Buffer.from("\n")]));
      this.walk(content, resources, state, "page", 0);
    } catch (e) {
      this.issue(
        { page: this.page.number, path: "page" },
        "unreadable-content",
        e instanceof Error ? e.message : String(e),
        true
      );
    }
  }
  private walk(
    bytes: Uint8Array,
    resources: PDFDict | undefined,
    initial: GraphicsState,
    path: string,
    depth: number
  ) {
    let state = copy(initial),
      geometry = new PathExtents();
    let clippingPending = false,
      textOpen = false,
      compatibility = 0;
    let textMatrix: Matrix = identity,
      lineMatrix: Matrix = identity,
      leading = 0;
    const stack: GraphicsState[] = [];
    const marked: string[] = [];
    const at = (offset: number): Location => ({ page: this.page.number, path, offset });
    const colorUse = (location: Location, purpose: "fill" | "stroke", paint: string) => {
      const ink = state[purpose];
      if (ink.color.family === "Pattern")
        this.issue(
          location,
          "pattern-contents",
          "Pattern paint cell or shading was not expanded",
          true
        );
      this.page.colors.push({
        ...location,
        purpose,
        paint,
        space: ink.color,
        values: ink.values,
        overprint: ink.overprint,
      });
    };
    const trouble = (op: Operator, message: string) =>
      this.issue(at(op.offset), "operator-state", message, true);
    const clearPath = () => {
      if (clippingPending) {
        const bounds = geometry.bounds;
        state.clipping = bounds && state.clipping ? intersection(bounds, state.clipping) : null;
      }
      clippingPending = false;
      geometry = new PathExtents();
    };
    const paintPath = (op: Operator, fill: boolean, stroke: boolean) => {
      this.page.paints++;
      const bounds = geometry.bounds;
      const visible = bounds && state.clipping ? intersection(bounds, state.clipping) : null;
      this.page.pathBounds = union(this.page.pathBounds, visible);
      if (fill) colorUse(at(op.offset), "fill", op.name);
      if (stroke) {
        colorUse(at(op.offset), "stroke", op.name);
        this.page.strokes.push({
          ...at(op.offset),
          widthPt: state.width * effectiveScale(state.matrix),
          hairline: state.width === 0,
          bounds,
        });
      }
      clearPath();
    };
    const processText = (op: Operator) => {
      if (!textOpen) trouble(op, "Text painting outside BT/ET");
      const last = op.args.at(-1);
      const strings = Array.isArray(last) ? last : [last];
      let used = 0;
      for (const v of strings)
        if (v && typeof v === "object" && "kind" in v && v.kind === "bytes") used += v.bytes;
      if (!used) return;
      if (state.textMode >= 4)
        this.issue(
          at(op.offset),
          "text-clipping",
          "Text outlines contribute a clipping path",
          true
        );
      if (state.font?.subtype === "Type3")
        this.issue(at(op.offset), "type3-glyphs", "Type 3 glyph content was not expanded", true);
      const visible = state.textMode !== 3 && state.textMode !== 7;
      if (visible) this.page.paints++;
      if (!state.font) {
        this.issue(at(op.offset), "missing-font", "Text uses an unresolved font", true);
        return;
      }
      const tm = concat(state.matrix, textMatrix);
      this.page.fonts.push({
        ...at(op.offset),
        font: state.font,
        sizePt: Math.abs(state.fontSize) * Math.hypot(tm[2], tm[3]),
        bytes: used,
        renderingMode: state.textMode,
      });
      if ([0, 2, 4, 6].includes(state.textMode)) colorUse(at(op.offset), "fill", "text");
      if ([1, 2, 5, 6].includes(state.textMode)) colorUse(at(op.offset), "stroke", "text");
    };
    const colorSet = (op: Operator, target: "fill" | "stroke", family: string) => {
      const expected = basicColor(family).channels!;
      if (!exactlyNumbers(op.args, expected)) {
        trouble(op, "Invalid number of device color operands");
        return;
      }
      state[target] = {
        ...state[target],
        color: describeColor(PDFName.of(family), resources),
        values: op.args,
      };
    };
    for (const op of new ContentReader(bytes).operations()) {
      if (++this.page.operations > this.limits.maxOperatorsPerPage)
        throw new Error("Page operator budget exceeded");
      const args = op.args,
        n = op.name,
        key = nameOperand(args[0]);
      switch (n) {
        case "q":
          stack.push(copy(state));
          break;
        case "Q": {
          const last = stack.pop();
          if (last) state = last;
          else trouble(op, "Graphics restore without save");
          break;
        }
        case "cm":
          if (exactlyNumbers(args, 6))
            state.matrix = concat(state.matrix, args as unknown as Matrix);
          else trouble(op, "Expected six CTM values");
          break;
        case "w":
          if (exactlyNumbers(args, 1) && args[0] >= 0) state.width = args[0];
          else trouble(op, "Invalid stroke width");
          break;
        case "G":
          colorSet(op, "stroke", "DeviceGray");
          break;
        case "g":
          colorSet(op, "fill", "DeviceGray");
          break;
        case "RG":
          colorSet(op, "stroke", "DeviceRGB");
          break;
        case "rg":
          colorSet(op, "fill", "DeviceRGB");
          break;
        case "K":
          colorSet(op, "stroke", "DeviceCMYK");
          break;
        case "k":
          colorSet(op, "fill", "DeviceCMYK");
          break;
        case "CS":
        case "cs": {
          const target = n === "CS" ? "stroke" : "fill";
          if (!key) {
            trouble(op, "Missing color-space name");
            break;
          }
          const color = describeColor(PDFName.of(key), resources);
          const initialValues = color.channels ? Array<number>(color.channels).fill(0) : null;
          if (initialValues && ["Separation", "DeviceN"].includes(color.family))
            initialValues.fill(1);
          if (initialValues && color.family === "DeviceCMYK") initialValues[3] = 1;
          state[target] = { ...state[target], color, values: initialValues };
          break;
        }
        case "SC":
        case "SCN":
        case "sc":
        case "scn": {
          const target = n === n.toUpperCase() ? "stroke" : "fill";
          state[target] = {
            ...state[target],
            values: args.every((v) => typeof v === "number") ? args : null,
          };
          break;
        }
        case "m":
        case "l":
        case "c":
        case "v":
        case "y": {
          const length = n === "c" ? 6 : n === "v" || n === "y" ? 4 : 2;
          if (!exactlyNumbers(args, length)) {
            trouble(op, "Invalid path coordinates");
            break;
          }
          const point = (i: number) => transform(state.matrix, args[i], args[i + 1]);
          try {
            if (n === "m") geometry.move(point(0));
            else if (n === "l") geometry.line(point(0));
            else if (n === "c") geometry.curve(point(0), point(2), point(4));
            else if (n === "v") geometry.curve(null, point(0), point(2));
            else geometry.curve(point(0), null, point(2));
          } catch (e) {
            trouble(op, e instanceof Error ? e.message : String(e));
          }
          break;
        }
        case "re": {
          if (!exactlyNumbers(args, 4)) {
            trouble(op, "Invalid rectangle coordinates");
            break;
          }
          const [x, y, w, h] = args;
          geometry.rectangle(state.matrix, x, y, w, h);
          break;
        }
        case "W":
        case "W*":
          clippingPending = true;
          break;
        case "n":
          clearPath();
          break;
        case "S":
        case "s":
          paintPath(op, false, true);
          break;
        case "f":
        case "f*":
        case "F":
          paintPath(op, true, false);
          break;
        case "B":
