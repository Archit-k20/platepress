export { BinaryReader as IccReader } from "./binary-reader.js";

export const xyzFromLab = (
  [l, a, b]: readonly number[],
  white: readonly number[] = [0.9642, 1, 0.8249]
): [number, number, number] => {
  const fy = (l + 16) / 116;
  const inverse = (f: number) => (f > 6 / 29 ? f * f * f : (f - 4 / 29) * (108 / 841));
  return [
    white[0] * inverse(fy + a / 500),
    white[1] * inverse(fy),
    white[2] * inverse(fy - b / 200),
  ];
};
export function labFromXyz(
  [x, y, z]: readonly number[],
  white: readonly number[] = [0.9642, 1, 0.8249]
): [number, number, number] {
  const f = (r: number) => (r > 216 / 24389 ? Math.cbrt(r) : r * (841 / 108) + 4 / 29);
  const fx = f(x / white[0]),
    fy = f(y / white[1]),
    fz = f(z / white[2]);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
