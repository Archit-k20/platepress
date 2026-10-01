type Instruction = number | boolean | string | Instruction[];
type Operand = number | boolean | Instruction[];
const integer = (x: number) => Number.isInteger(x) && x >= -2147483648 && x <= 2147483647;
const binaryMath: Record<string, (left: number, right: number) => number> = {
  add: (a, b) => a + b,
  sub: (a, b) => a - b,
  mul: (a, b) => a * b,
  div: (a, b) => a / b,
  exp: (a, b) => a ** b,
  atan: (a, b) => ((Math.atan2(a, b) * 180) / Math.PI + 360) % 360,
};
const unaryMath: Record<string, (n: number) => number> = {
  abs: Math.abs,
  ceiling: Math.ceil,
  floor: Math.floor,
  truncate: Math.trunc,
  round: (n) => Math.floor(n + 0.5),
  neg: (n) => -n,
  sqrt: Math.sqrt,
  ln: Math.log,
  log: Math.log10,
  sin: (n) => Math.sin((n * Math.PI) / 180),
  cos: (n) => Math.cos((n * Math.PI) / 180),
  cvi: Math.trunc,
  cvr: (n) => n,
};
function parse(source: string): Instruction[] {
  if (source.length > 65536) throw new Error("Calculator program exceeds 64 KiB");
  const groups: Instruction[][] = [[]];
  // The PDF calculator language has no dictionaries, file access, definitions
  // or loops. Parsing nested braces constructs literal procedures only.
  const tokens = source.replace(/%[^\r\n]*/g, " ").match(/[{}]|[^{}\s\0]+/g) ?? [];
  for (const t of tokens) {
    const current = groups[groups.length - 1];
    if (t === "{") {
      if (groups.length > 32) throw new Error("Calculator nesting limit exceeded");
      const procedure: Instruction[] = [];
      current.push(procedure);
      groups.push(procedure);
    } else if (t === "}") {
      if (groups.length === 1) throw new Error("Unexpected calculator closing brace");
      groups.pop();
    } else if (t === "true" || t === "false") current.push(t === "true");
    else if (/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(t)) {
      if (!Number.isFinite(Number(t))) throw new Error("Invalid calculator number");
      current.push(Number(t));
    } else if (/^[a-z]+$/.test(t)) current.push(t);
    else throw new Error("Invalid calculator token " + t);
  }
  if (groups.length !== 1 || groups[0].length !== 1 || !Array.isArray(groups[0][0]))
    throw new Error("Expected one complete calculator procedure");
  return groups[0][0];
}
export function compileCalculator(source: string, outputs: number) {
  const code = parse(source);
  return (input: readonly number[]) => {
    const stack: Operand[] = [...input];
    let budget = 65536;
    const pop = (): Operand => {
      if (!stack.length) throw new Error("Calculator operand stack underflow");
      return stack.pop()!;
    };
    const popNumber = () => {
      const n = pop();
      if (typeof n !== "number") throw new Error("Expected a calculator number");
      return n;
    };
    const popInt = () => {
      const n = popNumber();
      if (!integer(n)) throw new Error("Expected a 32-bit calculator integer");
      return n;
    };
    const popBool = () => {
      const value = pop();
      if (typeof value !== "boolean") throw new Error("Expected a calculator boolean");
      return value;
    };
    const procedure = () => {
      const value = pop();
      if (!Array.isArray(value)) throw new Error("Expected a calculator procedure");
      return value;
    };
    const put = (v: number) => {
      if (!Number.isFinite(v)) throw new Error("Undefined calculator arithmetic result");
      stack.push(v);
    };
    const count = (n: number) => {
      if (n < 0 || n > stack.length) throw new Error("Invalid calculator stack count");
      return n;
    };
    function run(program: Instruction[]) {
      for (const ins of program) {
        if (--budget < 0 || stack.length > 1024)
          throw new Error("Calculator evaluation budget exceeded");
        if (typeof ins !== "string") {
          stack.push(ins);
          continue;
        }
        if (Object.hasOwn(binaryMath, ins)) {
          const r = popNumber(),
            l = popNumber();
          put(binaryMath[ins](l, r));
          continue;
        }
        if (Object.hasOwn(unaryMath, ins)) {
          put(unaryMath[ins](popNumber()));
          continue;
        }
        switch (ins) {
          case "idiv":
          case "mod": {
            const b = popInt(),
              a = popInt();
            if (!b) throw new Error("Integer division by zero");
            const value = ins === "idiv" ? Math.trunc(a / b) : a % b;
            if (!integer(value)) throw new Error("Integer result outside range");
            put(value);
            break;
          }
          case "gt":
          case "lt":
          case "ge":
          case "le": {
            const r = popNumber(),
              l = popNumber();
            stack.push(
              ins === "gt" ? l > r : ins === "lt" ? l < r : ins === "ge" ? l >= r : l <= r
            );
            break;
          }
          case "eq":
          case "ne": {
            const a = pop(),
              b = pop();
            stack.push(ins === "eq" ? a === b : a !== b);
            break;
          }
          case "not": {
            const a = pop();
            if (typeof a === "boolean") stack.push(!a);
            else if (typeof a === "number" && integer(a)) stack.push(~a);
            else throw new Error("not expects boolean or integer");
            break;
          }
          case "and":
          case "or":
          case "xor": {
            const b = pop(),
              a = pop();
            if (typeof a === "boolean" && typeof b === "boolean")
              stack.push(ins === "and" ? a && b : ins === "or" ? a || b : a !== b);
            else if (typeof a === "number" && typeof b === "number" && integer(a) && integer(b))
              stack.push(ins === "and" ? a & b : ins === "or" ? a | b : a ^ b);
            else
              throw new Error(
                "Bitwise operator operands must have matching boolean or integer type"
              );
            break;
          }
          case "bitshift": {
            const k = popInt(),
              v = popInt();
            stack.push(Math.abs(k) >= 32 ? 0 : k >= 0 ? v << k : (v >>> -k) | 0);
            break;
          }
          case "dup": {
            const a = pop();
            stack.push(a, a);
            break;
          }
          case "exch": {
            const a = pop(),
              b = pop();
            stack.push(a, b);
            break;
          }
          case "pop":
            pop();
            break;
          case "index": {
            const n = popInt();
            if (n < 0 || n >= stack.length) throw new Error("Invalid calculator stack index");
            stack.push(stack[stack.length - 1 - n]);
            break;
          }
          case "copy": {
            const n = count(popInt());
            if (stack.length + n > 1024) throw new Error("Calculator stack capacity exceeded");
            if (n) stack.push(...stack.slice(-n));
            break;
          }
          case "roll": {
            const displacement = popInt(),
              n = count(popInt());
            if (n) {
              const shift = ((displacement % n) + n) % n;
              if (shift) {
                const tail = stack.splice(stack.length - shift, shift);
                stack.splice(stack.length - (n - shift), 0, ...tail);
              }
            }
            break;
          }
          case "if": {
            const then = procedure(),
              test = popBool();
            if (test) run(then);
            break;
          }
          case "ifelse": {
            const otherwise = procedure(),
              then = procedure(),
              test = popBool();
            run(test ? then : otherwise);
            break;
          }
          default:
            throw new Error("Unsupported calculator operator " + ins);
        }
      }
    }
    run(code);
    if (
      stack.length !== outputs ||
      !stack.every((v): v is number => typeof v === "number" && Number.isFinite(v))
    )
      throw new Error("Calculator result does not match function range");
    return stack;
  };
}
