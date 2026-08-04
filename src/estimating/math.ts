export function integer(value: bigint): number {
  const n = Number(value);
  if (!Number.isSafeInteger(n)) throw new Error("Cost calculation exceeds safe integer range");
  return n;
}
export function ratio(
  n: number,
  multiplier: number,
  denominator: number,
  round: "ceil" | "nearest" | "floor" = "nearest"
) {
  if (
    ![n, multiplier, denominator].every((x) => Number.isSafeInteger(x) && x >= 0) ||
    denominator === 0
  )
    throw new Error("Expected nonnegative integer cost operands and positive divisor");
  const d = BigInt(denominator),
    product = BigInt(n) * BigInt(multiplier);
  return integer(
    round === "ceil"
      ? (product + d - 1n) / d
      : round === "nearest"
        ? (product * 2n + d) / (2n * d)
        : product / d
  );
}
export function sum(items: Iterable<number>) {
  let n = 0n;
  for (const x of items) {
    if (!Number.isSafeInteger(x)) throw new Error("Invalid monetary component");
    n += BigInt(x);
  }
  return integer(n);
}
export interface Share {
  id: string;
  weight: number;
}
