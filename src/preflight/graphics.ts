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
        case "B*":
        case "b":
        case "b*":
          paintPath(op, true, true);
          break;
        case "BT":
          if (textOpen) trouble(op, "Nested text object");
          textOpen = true;
          textMatrix = identity;
          lineMatrix = identity;
          break;
        case "ET":
          if (!textOpen) trouble(op, "Text end without begin");
          textOpen = false;
          break;
        case "Tf": {
          if (!key || typeof args[1] !== "number") {
            trouble(op, "Invalid font selection");
            break;
          }
          const font = asDict(resource(resources, "Font", key));
          if (font) {
            let desc = this.fonts.get(font);
            if (!desc) {
              desc = describeFont(font);
              this.fonts.set(font, desc);
            }
            state.font = desc;
          } else state.font = null;
          state.fontSize = args[1];
          break;
        }
        case "Tr":
          if (exactlyNumbers(args, 1) && Number.isInteger(args[0]) && args[0] >= 0 && args[0] <= 7)
            state.textMode = args[0];
          else trouble(op, "Invalid text rendering mode");
          break;
        case "Tm":
          if (exactlyNumbers(args, 6)) {
            lineMatrix = args as unknown as Matrix;
            textMatrix = lineMatrix;
          } else trouble(op, "Invalid text matrix");
          break;
        case "TL":
          if (exactlyNumbers(args, 1)) leading = args[0];
          break;
        case "Td":
        case "TD":
          if (exactlyNumbers(args, 2)) {
            lineMatrix = concat(lineMatrix, [1, 0, 0, 1, args[0], args[1]]);
            textMatrix = lineMatrix;
            if (n === "TD") leading = -args[1];
          } else trouble(op, "Invalid text displacement");
          break;
        case "T*":
          lineMatrix = concat(lineMatrix, [1, 0, 0, 1, 0, -leading]);
          textMatrix = lineMatrix;
          break;
        case "Tj":
        case "TJ":
        case "'":
        case '"':
          processText(op);
          break;
        case "gs": {
          const gs = key ? asDict(resource(resources, "ExtGState", key)) : undefined;
          if (!gs) {
            trouble(op, "Unresolved graphics state " + key);
            break;
          }
          this.applyExtendedState(gs, state, at(op.offset));
          break;
        }
        case "sh": {
          const shading = key ? asDict(resource(resources, "Shading", key)) : undefined;
          if (!shading) {
            trouble(op, "Unresolved shading " + key);
            break;
          }
          this.page.colors.push({
            ...at(op.offset),
            space: describeColor(entry(shading, "ColorSpace"), resources),
            purpose: "shading",
            values: null,
            overprint: state.fill.overprint,
            paint: "sh",
          });
          this.page.paints++;
          break;
        }
        case "Do": {
          if (!key) {
            trouble(op, "Missing XObject name");
            break;
          }
          const obj = resource(resources, "XObject", key);
          const location = { ...at(op.offset), path: path + "/" + encodeURIComponent(key) };
          if (!(obj instanceof PDFStream)) {
            this.issue(location, "missing-resource", "Unresolved XObject " + key, true);
            break;
          }
          const subtype = nameAt(obj.dict, "Subtype");
          if (subtype === "Image") {
            this.image(location, state, {
              width: numberAt(obj.dict, "Width"),
              height: numberAt(obj.dict, "Height"),
              bits: numberAt(obj.dict, "BitsPerComponent"),
              mask: boolAt(obj.dict, "ImageMask") ?? false,
              softMask: entry(obj.dict, "SMask") instanceof PDFStream,
              interpolate: boolAt(obj.dict, "Interpolate") ?? false,
              color: describeColor(entry(obj.dict, "ColorSpace"), resources),
              filters: filters(obj.dict),
              inline: false,
            });
          } else if (subtype === "Form") {
            this.form(obj, resources, state, location, depth);
          } else
            this.issue(
              location,
              "unsupported-xobject",
              "Unsupported XObject subtype " + String(subtype),
              true
            );
          break;
        }
        case "BI":
          this.inlineImage(args[0] as DictToken, resources, state, at(op.offset));
          break;
        case "BMC":
        case "BDC":
          marked.push(key ?? "unknown");
          break;
        case "EMC":
          if (!marked.pop()) trouble(op, "Marked-content end without begin");
          break;
        case "BX":
          compatibility++;
          break;
        case "EX":
          if (compatibility) compatibility--;
          else trouble(op, "Compatibility end without begin");
          break;
        case "h":
          geometry.close();
          break;
        case "J":
        case "j":
        case "M":
        case "d":
        case "ri":
        case "i":
        case "Tc":
        case "Tw":
        case "Tz":
        case "Ts":
        case "MP":
        case "DP":
        case "d0":
        case "d1":
          break;
        default:
          if (!compatibility)
            this.issue(
              at(op.offset),
              "unknown-operator",
              "Unrecognized content operator " + n,
              true
            );
      }
    }
    if (stack.length || marked.length || textOpen || compatibility) {
      this.issue(
        { page: this.page.number, path },
        "unbalanced-content",
        "Content leaves open graphics, text, marked-content or compatibility scopes",
        true
      );
    }
  }

  private form(
    form: PDFStream,
    resources: PDFDict | undefined,
    state: GraphicsState,
    at: Location,
    depth: number
  ) {
    this.page.formCalls++;
    if (this.active.has(form)) {
      this.issue(at, "recursive-form", "Recursive form invocation", true);
      return;
    }
    if (depth >= this.limits.maxFormDepth) {
      this.issue(at, "form-depth", "Nested form depth limit reached", true);
      return;
    }
    const local = copy(state),
      matrixRaw = entry(form.dict, "Matrix");
    if (matrixRaw) {
      const matrix = numbers(matrixRaw);
      if (!finiteMatrix(matrix)) {
        this.issue(at, "form-matrix", "Invalid form matrix", true);
        return;
      }
      local.matrix = concat(state.matrix, matrix);
    }
    const box = boxFrom(entry(form.dict, "BBox"));
    if (box && local.clipping) {
      const bounds = transformedBox(local.matrix, box);
      local.clipping = bounds ? intersection(bounds, local.clipping) : null;
    }
    if (!box) this.issue(at, "form-box", "Form has no usable bounding box", true);
    const group = dictAt(form.dict, "Group");
    if (nameAt(group, "S") === "Transparency") {
      this.page.transparency.push({
        ...at,
        fillAlpha: local.fillAlpha,
        strokeAlpha: local.strokeAlpha,
        blendMode: local.blendMode,
        softMask: local.mask,
        group: true,
      });
    }
    this.active.add(form);
    try {
      this.walk(
        this.decode(form),
        dictAt(form.dict, "Resources") ?? resources,
        local,
        at.path,
        depth + 1
      );
    } catch (e) {
      if (this.page.operations > this.limits.maxOperatorsPerPage) throw e;
      this.issue(at, "unreadable-form", e instanceof Error ? e.message : String(e), true);
    } finally {
      this.active.delete(form);
    }
  }
  private applyExtendedState(dict: PDFDict, state: GraphicsState, at: Location) {
    state.fillAlpha = numberAt(dict, "ca") ?? state.fillAlpha;
    state.strokeAlpha = numberAt(dict, "CA") ?? state.strokeAlpha;
    state.width = numberAt(dict, "LW") ?? state.width;
    const blend = entry(dict, "BM");
    if (blend) state.blendMode = asName(blend) ?? asName(elements(blend)[0]) ?? "Unknown";
    const soft = entry(dict, "SMask");
    if (soft) state.mask = asName(soft) !== "None";
    const op = boolAt(dict, "OP"),
      fill = boolAt(dict, "op");
    if (op !== undefined) state.stroke = { ...state.stroke, overprint: op };
    if (fill !== undefined || op !== undefined)
      state.fill = { ...state.fill, overprint: fill ?? op! };
    const fontSelection = elements(entry(dict, "Font"));
    if (fontSelection.length) {
      const font = asDict(fontSelection[0]);
      state.font = font ? describeFont(font) : null;
      const size = fontSelection[1]?.toString();
      if (size && Number.isFinite(Number(size))) state.fontSize = Number(size);
    }
    if (
      state.fillAlpha !== 1 ||
      state.strokeAlpha !== 1 ||
      !["Normal", "Compatible"].includes(state.blendMode) ||
      state.mask
    ) {
      this.page.transparency.push({
        ...at,
        fillAlpha: state.fillAlpha,
        strokeAlpha: state.strokeAlpha,
        blendMode: state.blendMode,
        softMask: state.mask,
        group: false,
      });
    }
  }
  private image(
    at: Location,
    state: GraphicsState,
    image: {
      width: number | undefined;
      height: number | undefined;
      bits: number | undefined;
      mask: boolean;
      softMask: boolean;
      interpolate: boolean;
      color: ColorSpace;
      filters: string[];
      inline: boolean;
    }
  ) {
    const { width, height } = image;
    if (
      !width ||
      !height ||
      !Number.isInteger(width) ||
      !Number.isInteger(height) ||
      width < 1 ||
      height < 1
    ) {
      this.issue(at, "image-size", "Invalid sampled image dimensions", true);
      return;
    }
    const color = image.mask ? state.fill.color : image.color;
    const bounds = transformedBox(state.matrix, { left: 0, bottom: 0, right: 1, top: 1 });
    this.page.images.push({
      ...at,
      ...image,
      width,
      height,
      bits: image.bits ?? (image.mask ? 1 : null),
      color,
      matrix: state.matrix,
      bounds,
      visibleBounds: bounds && state.clipping ? intersection(bounds, state.clipping) : null,
      ppi: imageDensity(state.matrix, width, height),
    });
    this.page.colors.push({
      ...at,
      space: color,
      purpose: "image",
      paint: image.inline ? "BI" : "Do",
      values: image.mask ? state.fill.values : null,
      overprint: state.fill.overprint,
    });
    this.page.paints++;
  }
  private inlineImage(
    dict: DictToken,
    resources: PDFDict | undefined,
    state: GraphicsState,
    at: Location
  ) {
    const get = (short: string, long: string) => dict.entries.get(short) ?? dict.entries.get(long);
    const num = (short: string, long: string) => {
      const v = get(short, long);
      return typeof v === "number" ? v : undefined;
    };
    const filter = get("F", "Filter"),
      cs = get("CS", "ColorSpace");
    const key = nameOperand(Array.isArray(cs) ? cs[0] : cs) ?? "Unknown";
    this.image(at, state, {
      width: num("W", "Width"),
      height: num("H", "Height"),
      bits: num("BPC", "BitsPerComponent"),
      mask: get("IM", "ImageMask") === true,
      softMask: false,
      interpolate: get("I", "Interpolate") === true,
      filters: (filter ? (Array.isArray(filter) ? filter : [filter]) : []).map(
        (f) => nameOperand(f) ?? "Unknown"
      ),
      color: describeColor(PDFName.of(key), resources),
      inline: true,
    });
  }
}
