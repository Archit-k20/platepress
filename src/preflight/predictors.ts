export type SampleDepth = 1 | 2 | 4 | 8 | 16;
export interface RasterLayout {
  width: number;
  height: number;
  channels: number;
  bits: SampleDepth;
}
export interface Predictor {
  code: number;
  columns: number;
  colors: number;
  bits: SampleDepth;
}
export function packedRowBytes(width: number, channels: number, bits: SampleDepth) {
  if (
    !Number.isSafeInteger(width) ||
    width < 1 ||
    !Number.isInteger(channels) ||
    channels < 1 ||
    channels > 32 ||
    ![1, 2, 4, 8, 16].includes(bits)
  ) {
    throw new Error("Invalid sampled raster dimensions or precision");
  }
  const bytes = Math.ceil((width * channels * bits) / 8);
  if (!Number.isSafeInteger(bytes) || bytes > 256 * 1024 * 1024)
    throw new Error("Raster row exceeds supported size");
  return bytes;
}
export function sampleValue(row: Uint8Array, index: number, bits: SampleDepth) {
  if (bits === 8) return row[index];
  if (bits === 16) return (row[index * 2] << 8) | row[index * 2 + 1];
  const offset = index * bits;
  return (row[offset >>> 3] >>> (8 - bits - (offset & 7))) & ((1 << bits) - 1);
}
function setValue(row: Uint8Array, index: number, bits: SampleDepth, value: number) {
  if (bits === 8) {
    row[index] = value;
    return;
  }
  if (bits === 16) {
    row[index * 2] = value >>> 8;
    row[index * 2 + 1] = value;
    return;
  }
  const offset = index * bits,
    byte = offset >>> 3,
    shift = 8 - bits - (offset & 7),
    mask = ((1 << bits) - 1) << shift;
  row[byte] = (row[byte] & ~mask) | ((value << shift) & mask);
}
function paeth(left: number, up: number, ul: number) {
  const estimate = left + up - ul,
    a = Math.abs(estimate - left),
    b = Math.abs(estimate - up),
    c = Math.abs(estimate - ul);
  return a <= b && a <= c ? left : b <= c ? up : ul;
}
/** Reverse filter prediction after final stream decompression. Image row layout
 * can differ from the filter's predictor layout; enforce the byte count at both ends. */
export function undoPrediction(input: Uint8Array, p: Predictor, expected: number) {
  if (!Number.isSafeInteger(expected) || expected < 1 || expected > 256 * 1024 * 1024)
    throw new Error("Invalid expected raster byte count");
  if (p.code === 1) {
    if (input.length !== expected)
      throw new Error("Image stream length differs from its dimensions");
    return input;
  }
  const rowBytes = packedRowBytes(p.columns, p.colors, p.bits);
  if (expected % rowBytes) throw new Error("Predictor rows do not tile image data");
  const rows = expected / rowBytes;
  if (p.code === 2) {
    if (input.length !== expected)
      throw new Error("TIFF predictor length differs from declared row count");
    const out = new Uint8Array(input);
    const mask = 2 ** p.bits - 1;
    for (let y = 0; y < rows; y++) {
      const row = out.subarray(y * rowBytes, (y + 1) * rowBytes);
      for (let i = p.colors; i < p.columns * p.colors; i++)
        setValue(
          row,
          i,
          p.bits,
          (sampleValue(row, i, p.bits) + sampleValue(row, i - p.colors, p.bits)) & mask
        );
    }
    return out;
  }
  if (!Number.isInteger(p.code) || p.code < 10 || p.code > 15)
    throw new Error("Unsupported PDF predictor " + p.code);
  if (input.length !== expected + rows)
    throw new Error("PNG predictor row count or stride mismatch");
  const out = new Uint8Array(expected),
    stride = Math.ceil((p.colors * p.bits) / 8);
  for (let y = 0; y < rows; y++) {
    const start = y * rowBytes,
      encoded = y * (rowBytes + 1);
    const filter = input[encoded];
    if (filter > 4) throw new Error("Invalid PNG row filter " + filter);
    for (let x = 0; x < rowBytes; x++) {
      const at = start + x,
        left = x >= stride ? out[at - stride] : 0,
        up = y ? out[at - rowBytes] : 0,
        ul = y && x >= stride ? out[at - rowBytes - stride] : 0;
      const prediction =
        filter === 0
          ? 0
          : filter === 1
            ? left
            : filter === 2
              ? up
              : filter === 3
                ? (left + up) >>> 1
                : paeth(left, up, ul);
      out[at] = input[encoded + 1 + x] + prediction;
    }
  }
  return out;
}
export function rasterPixels(
  layout: RasterLayout,
  data: Uint8Array,
  visit: (x: number, y: number, components: readonly number[]) => void
) {
  const rowBytes = packedRowBytes(layout.width, layout.channels, layout.bits);
  if (
    !Number.isSafeInteger(layout.height) ||
    layout.height <= 0 ||
    data.length !== rowBytes * layout.height
  )
    throw new Error("Raster data does not cover image dimensions");
  const pixel = Array<number>(layout.channels);
  for (let y = 0; y < layout.height; y++) {
    const row = data.subarray(y * rowBytes, (y + 1) * rowBytes);
    for (let x = 0; x < layout.width; x++) {
      for (let ch = 0; ch < layout.channels; ch++)
        pixel[ch] = sampleValue(row, x * layout.channels + ch, layout.bits);
      visit(x, y, pixel);
    }
  }
}
