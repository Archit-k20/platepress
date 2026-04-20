import { IccReader } from "./icc-reader.js";
export type GridInterpolation = "multilinear" | "simplex";
export interface GridSampler {
  dimensions: number[];
  outputs: number;
  sample: (values: readonly number[]) => number[];
}
export function validateTuple(values: readonly number[], dimension: number, label: string) {
  if (values.length !== dimension || !values.every((v) => Number.isFinite(v) && v >= 0 && v <= 1))
    throw new Error(label + " requires " + dimension + " normalized channel values");
}
export function normalizedGrid(
  r: IccReader,
  start: number,
  grid: number[],
  outputs: number,
  precision: 1 | 2,
  method: GridInterpolation
): GridSampler {
  if (
    grid.length < 1 ||
    grid.length > 15 ||
    grid.some((v) => !Number.isInteger(v) || v < 2 || v > 255) ||
    !Number.isInteger(outputs) ||
    outputs < 1 ||
    outputs > 15
  )
    throw new Error("Unsupported interpolation grid dimensions");
  if (method !== "simplex" && method !== "multilinear")
    throw new Error("Unsupported CLUT interpolation method");
  const strides: number[] = [];
  let length = outputs;
  for (let i = grid.length - 1; i >= 0; i--) {
    strides[i] = length;
    length *= grid[i];
  }
  r.require(start, length * precision);
  const max = precision === 1 ? 255 : 65535;
  const read = (i: number) => (precision === 1 ? r.u8(start + i) : r.u16(start + i * 2)) / max;
  return {
    dimensions: [...grid],
    outputs,
    sample: (input: readonly number[]) => {
      validateTuple(input, grid.length, "CLUT");
      const out = Array<number>(outputs).fill(0),
        fractions: number[] = [];
      let base = 0;
      for (let i = 0; i < grid.length; i++) {
        const coordinate = input[i] * (grid[i] - 1),
          index = Math.min(grid[i] - 2, Math.floor(coordinate));
        base += index * strides[i];
        fractions.push(coordinate - index);
      }
      const contribute = (index: number, weight: number) => {
        if (!weight) return;
        for (let i = 0; i < outputs; i++) out[i] += weight * read(index + i);
      };
      if (method === "simplex") {
        // Trace the enclosing simplex through grid vertices from the largest
        // fractional coordinate to the smallest. This also handles tied faces.
        const axes = grid.map((_, i) => i).sort((a, b) => fractions[b] - fractions[a] || a - b);
        let previous = 1;
        for (const axis of axes) {
          contribute(base, previous - fractions[axis]);
          base += strides[axis];
          previous = fractions[axis];
        }
        contribute(base, previous);
      } else {
        function corner(axis: number, node: number, weight: number) {
          if (!weight) return;
          if (axis === grid.length) {
            contribute(node, weight);
            return;
          }
          const t = fractions[axis];
          corner(axis + 1, node, weight * (1 - t));
          corner(axis + 1, node + strides[axis], weight * t);
        }
        corner(0, base, 1);
      }
      return out;
    },
  };
}
export function sampleChannelTables(
  r: IccReader,
  offset: number,
  channels: number,
  count: number,
  precision: 1 | 2
) {
  if (count < 2 || count > 4096) throw new Error("Invalid ICC one-dimensional table length");
  r.require(offset, channels * count * precision);
  const read = (index: number) =>
    precision === 1 ? r.u8(offset + index) / 255 : r.u16(offset + index * 2) / 65535;
  return (values: readonly number[]) => {
    validateTuple(values, channels, "Channel tables");
    return values.map((v, ch) => {
      const at = v * (count - 1),
        index = Math.floor(at),
        frac = at - index;
      const base = ch * count;
      return read(base + index) * (1 - frac) + read(base + Math.min(index + 1, count - 1)) * frac;
    });
  };
}
