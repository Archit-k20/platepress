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
export function apportion(total: number, shares: readonly Share[]) {
  if (!Number.isSafeInteger(total) || total < 0)
    throw new Error("Expected nonnegative allocation amount");
  if (new Set(shares.map((s) => s.id)).size !== shares.length)
    throw new Error("Duplicate allocation recipient");
  if (shares.some((s) => !Number.isSafeInteger(s.weight) || s.weight < 0))
    throw new Error("Invalid allocation weight");
  const denom = shares.reduce((n, s) => n + BigInt(s.weight), 0n);
  if (!denom && total) throw new Error("Cannot apportion to zero weights");
  const amounts = shares.map((s, i) => {
    const numerator = BigInt(total) * BigInt(s.weight);
    return {
      id: s.id,
      index: i,
      value: denom ? integer(numerator / denom) : 0,
      remainder: denom ? numerator % denom : 0n,
    };
  });
  let left = total - sum(amounts.map((a) => a.value));
  const ranked = [...amounts].sort((a, b) =>
    a.remainder !== b.remainder
      ? a.remainder > b.remainder
        ? -1
        : 1
      : a.id < b.id
        ? -1
        : a.id > b.id
          ? 1
          : 0
  );
  for (const a of ranked) {
    if (!left) break;
    a.value++;
    left--;
  }
  return amounts.map(({ id, value }) => ({ id, value }));
}
