import { deflateSync } from "node:zlib";
import { expect, it, describe } from "vitest";
import { ContentReader } from "../src/preflight/content.js";
import { concat, transform, imageDensity, intersection } from "../src/preflight/geometry.js";
const scan = (text: string | Uint8Array) => [
  ...new ContentReader(typeof text === "string" ? Buffer.from(text, "latin1") : text).operations(),
];
describe("content operands", () => {
  it("keeps operators in strings and comments out of the graphics stream", () => {
    const ops = scan("% q Q BT\n(\\(cm\\)\\101\\n\\\r\nend) Tj /A#20B 12 Tf");
    expect(ops.map((o) => o.name)).toEqual(["Tj", "Tf"]);
    expect(ops[0].args).toEqual([{ kind: "bytes", bytes: 9 }]);
    expect(ops[1].args).toEqual([{ kind: "name", value: "A B" }, 12]);
  });
  it("counts odd-length hex and nested arrays while preserving composite operands", () => {
    const ops = scan(
      "[(abc) -1.25 <A02>] TJ /Span << /ActualText <42> /Flag true /Q [null] >> BDC EMC"
    );
    expect(ops[0].args[0]).toEqual([
      { kind: "bytes", bytes: 3 },
      -1.25,
      { kind: "bytes", bytes: 2 },
    ]);
    expect(ops[1].args[1]).toMatchObject({ kind: "dict" });
  });
  it.each(["(abc", "<AB0!> Tj", "<< 7 >> BDC", "[foo] TJ", "/Bad#XX 2 Tf", "1 2", "[[]"])(
    "reports invalid input %s",
    (text) => {
      expect(() => scan(text)).toThrow();
    }
  );
  it("skips raw inline image bytes containing what looks like an EI token", () => {
    const ops = scan("q BI /W 5 /H 1 /BPC 8 /CS /G ID x EI  EI Q");
    expect(ops.map((o) => o.name)).toEqual(["q", "BI", "Q"]);
  });
  it("finds the end of a deflated image without scanning binary values as operators", () => {
    const bytes = Buffer.concat([
      Buffer.from("BI /W 2 /H 1 /BPC 8 /CS /G /F /Fl ID "),
      deflateSync(Buffer.from([51, 72])),
      Buffer.from(" EI 1 w"),
    ]);
    expect(scan(bytes).map((o) => o.name)).toEqual(["BI", "w"]);
  });
  it.each(["/AHx ID 4E>", "/A85 ID 9jqo^~>", "/RL ID \x00A\x80"])(
    "handles bounded first filters %s",
    (encoded) => {
      expect(
        scan("BI /W 1 /H 1 /BPC 8 /CS /G /F " + encoded + " EI q Q").map((o) => o.name)
      ).toEqual(["BI", "q", "Q"]);
    }
  );
  it("stops before reporting misleading operations following an unsupported filter", () => {
    expect(() => scan("BI /F /Something ID Q q EI")).toThrow(/Unsupported inline image/);
  });
});
describe("placement geometry", () => {
  it("composes form transforms after their parent matrices", () => {
    const m = concat([2, 0, 0, 3, 10, 20], [0, 1, -1, 0, 4, 6]);
    expect(transform(m, 2, 5)).toEqual([8, 44]);
    expect(imageDensity([0, 36, -72, 0, 20, -9], 300, 600)).toEqual({ x: 600, y: 600 });
  });
  it("distinguishes degenerate images and non-overlapping clips", () => {
    expect(imageDensity([1, 0, 2, 0, 0, 0], 100, 100)).toBeNull();
    expect(
      intersection(
        { left: 0, right: 10, top: 5, bottom: 0 },
        { left: 10, right: 20, top: 5, bottom: 0 }
      )
    ).toBeNull();
  });
});
