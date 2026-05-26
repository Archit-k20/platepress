import { PDFDocument, PDFName, type PDFDict } from "pdf-lib";
import { expect, it } from "vitest";
import { proofSpotColors, analyzePdf } from "../src/preflight/index.js";
import { compileCalculator } from "../src/preflight/calculator.js";
import { compileTintFunction } from "../src/preflight/tint-function.js";
import { cubicExtent, PathExtents } from "../src/preflight/path-extents.js";
it("evaluates bounded PDF calculator control flow and preserves PostScript stack rotation direction", () => {
  const conditional = compileCalculator("{ dup 0.5 lt {dup mul} {sqrt} ifelse }", 1);
  expect(conditional([0.25])).toEqual([0.0625]);
  expect(conditional([0.81])[0]).toBeCloseTo(0.9);
  expect(compileCalculator("{ 3 1 roll }", 3)([1, 2, 3])).toEqual([3, 1, 2]);
  expect(compileCalculator("{ 3 -1 roll }", 3)([1, 2, 3])).toEqual([2, 3, 1]);
  expect(compileCalculator("{ 3 copy add add 4 -1 roll pop }", 3)([2, 3, 4])).toEqual([3, 4, 9]);
  expect(() => compileCalculator("{ 0 div }", 1)([1])).toThrow(/arithmetic/);
  expect(() => compileCalculator("{ missingoperator }", 1)([0.5])).toThrow(/Unsupported/);
});
it("interprets packed PDF sampled function grids with the first channel varying fastest", async () => {
  const pdf = await PDFDocument.create(),
    c = pdf.context;
  const fn = c.stream(Uint8Array.of(0b00110011), {
    FunctionType: 0,
    Domain: [0, 1, 0, 1],
    Range: [0, 1],
    Size: [2, 2],
    BitsPerSample: 2,
  });
  const evaluated = compileTintFunction(fn);
  expect(evaluated.evaluate([0.25, 0.7])[0]).toBeCloseTo(0.25);
  expect(evaluated.evaluate([4, -3])).toEqual([1]);
});
it("stitches exponential curves at the exact internal boundary and clips the final range", async () => {
  const pdf = await PDFDocument.create(),
    c = pdf.context;
  const first = c.obj({ FunctionType: 2, Domain: [0, 1], N: 2 }),
    second = c.obj({ FunctionType: 2, Domain: [0, 1], N: 1, C0: [0.6], C1: [1.5] });
  const stitch = compileTintFunction(
    c.obj({
      FunctionType: 3,
      Domain: [0, 1],
      Range: [0, 1],
      Encode: [0, 1, 0, 1],
      Bounds: [0.4],
      Functions: [first, second],
    })
  );
  expect(stitch.evaluate([0.2])).toEqual([0.25]);
  expect(stitch.evaluate([0.4])).toEqual([0.6]);
  expect(stitch.evaluate([1])).toEqual([1]);
});
it("compares same-name spot definitions across page resources and evaluates DeviceN ink mixes", async () => {
  const pdf = await PDFDocument.create(),
    c = pdf.context;
  function separation(tint: number) {
    return c.obj([
      PDFName.of("Separation"),
      PDFName.of("BrandBlue"),
      PDFName.of("DeviceCMYK"),
      c.obj({ FunctionType: 2, Domain: [0, 1], C0: [0, 0, 0, 0], C1: [tint, 0.5, 0, 0], N: 1 }),
    ]);
  }
  const page = pdf.addPage([40, 80]),
    second = pdf.addPage([40, 80]);
  const mix = c.flateStream("{ exch 0 exch 0 }", {
    FunctionType: 4,
    Domain: [0, 1, 0, 1],
    Range: [0, 1, 0, 1, 0, 1, 0, 1],
  });
  const recipe = c.obj([
    PDFName.of("DeviceN"),
    c.obj(["BrandBlue", "Varnish"]),
    PDFName.of("DeviceCMYK"),
    c.register(mix),
  ]);
  page.node.set(
    PDFName.of("Resources"),
    c.obj({ ColorSpace: { Ink: separation(1), Blend: recipe } })
  );
  second.node.set(PDFName.of("Resources"), c.obj({ ColorSpace: { LocalInk: separation(0.7) } }));
  const result = await proofSpotColors(await pdf.save(), {
    recipes: [
      { name: "Spot plus varnish", inks: { BrandBlue: 0.2, Varnish: 0.4 } },
      { name: "Missing", inks: { Orange: 1 } },
    ],
  });
  expect(result.unmatchedRecipes).toEqual(["Missing"]);
  const blended = result.definitions.find((r) => r.family === "DeviceN")!;
  expect(blended.samples.find((x) => x.source === "recipe")).toMatchObject({
    alternate: [0.4, 0, 0.2, 0],
  });
  expect(
    result.conflicts.some(
      (c) => c.maximumDifference !== null && Math.abs(c.maximumDifference - 0.3) < 1e-8
    )
  ).toBe(true);
});
it("computes curve extrema in page space and excludes a disjoint moveto from painted bounds", async () => {
  expect(cubicExtent([0, 0], [0, 100], [100, 100], [100, 0])).toEqual({
    left: 0,
    right: 100,
    bottom: 0,
    top: 75,
  });
  const path = new PathExtents();
  path.move([1000, 1200]);
  path.move([0, 0]);
  path.curve(null, [0, 100], [100, 100]);
  expect(path.bounds!.right).toBe(100);
  const pdf = await PDFDocument.create(),
    pg = pdf.addPage([100, 100]),
    c = pdf.context;
  pg.node.set(
    PDFName.of("Contents"),
    c.register(c.flateStream("99 99 m 0 0 m 0 100 100 100 100 0 c f"))
  );
  expect((await analyzePdf(await pdf.save())).pages[0].pathBounds).toMatchObject({
    right: 100,
    top: 75,
  });
});
