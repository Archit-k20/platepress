import { PDFDocument, PDFName } from "pdf-lib";
import { expect, it } from "vitest";
import {
  channelCount,
  evaluateCurve,
  inspectIcc,
  embeddedIntents,
  sampleMatrixProfile,
  profileFingerprint,
  labFromXyz,
  xyzFromLab,
} from "../src/preflight/index.js";
function grayProfile() {
  const bytes = Buffer.alloc(196);
  bytes.writeUInt32BE(bytes.length);
  bytes[8] = 4;
  bytes[9] = 0x30;
  bytes.write("mntrGRAYXYZ ", 12, "ascii");
  [2024, 2, 29, 9, 8, 7].forEach((v, i) => bytes.writeUInt16BE(v, 24 + 2 * i));
  bytes.write("acsp", 36, "ascii");
  [0.9642, 1, 0.8249].forEach((value, i) =>
    bytes.writeInt32BE(Math.round(value * 65536), 68 + 4 * i)
  );
  bytes.writeUInt32BE(2, 128);
  bytes.write("kTRC", 132);
  bytes.writeUInt32BE(156, 136);
  bytes.writeUInt32BE(14, 140);
  bytes.write("desc", 144);
  bytes.writeUInt32BE(172, 148);
  bytes.writeUInt32BE(21, 152);
  bytes.write("curv", 156);
  bytes.writeUInt32BE(1, 164);
  bytes.writeUInt16BE(512, 168);
  bytes.write("desc", 172);
  bytes.writeUInt32BE(9, 180);
  bytes.write("Gray ink", 184);
  Buffer.from(profileFingerprint(bytes), "hex").copy(bytes, 84);
  return bytes;
}
it("reads bounded ICC directory entries and verifies the profile revision ID", () => {
  const bytes = grayProfile(),
    icc = inspectIcc(bytes);
  expect(icc).toMatchObject({
    version: "4.3.0",
    description: "Gray ink",
    channels: 1,
    date: "2024-02-29T09:08:07.000Z",
    issues: [],
  });
  expect(sampleMatrixProfile(icc, [0.5]).xyz[1]).toBe(0.25);
  expect(sampleMatrixProfile(icc, [1]).lab[0]).toBeCloseTo(100);
  expect(() => sampleMatrixProfile(icc, [2])).toThrow(/sample/);
  bytes[184] = 0x62;
  expect(inspectIcc(bytes).issues[0].code).toBe("profile-id");
});
it("keeps valid tags when one tag directory entry points outside the record", () => {
  const bytes = grayProfile();
  bytes.writeUInt32BE(bytes.length - 2, 136);
  const report = inspectIcc(bytes);
  expect(report.tags[0].value).toBe(null);
  expect(report.issues.map((x) => x.code)).toContain("tag-bounds");
  expect(report.description).toBe("Gray ink");
  expect(() => inspectIcc(bytes.subarray(0, 140))).toThrow(/declared size/);
});
it("counts n-color spaces, interpolates sampled TRCs and round-trips dark Lab values", () => {
  expect(channelCount("BCLR")).toBe(11);
  expect(channelCount("1CLR")).toBe(null);
  expect(evaluateCurve({ kind: "samples", values: [0, 0.1, 1] }, 0.75)).toBeCloseTo(0.55);
  expect(
    evaluateCurve({ kind: "parametric", functionType: 3, parameters: [2, 1, 0, 0.5, 0.4] }, 0.2)
  ).toBeCloseTo(0.1);
  for (const value of [
    [0.1, 2, -1],
    [90, 40, 20],
  ]) {
    const recovered = labFromXyz(xyzFromLab(value));
    value.forEach((v, i) => expect(recovered[i]).toBeCloseTo(v, 8));
  }
});
it("links embedded ICC data and channel mismatches to each catalog intent", async () => {
  const pdf = await PDFDocument.create(),
    ctx = pdf.context;
  pdf.addPage([20, 40]);
  const profile = ctx.register(ctx.flateStream(grayProfile(), { N: 3 }));
  pdf.catalog.set(
    PDFName.of("OutputIntents"),
    ctx.obj([
      ctx.register(ctx.obj({ Type: "OutputIntent", DestOutputProfile: profile })),
      ctx.register(ctx.obj({ Type: "OutputIntent" })),
    ])
  );
  const intents = await embeddedIntents(await pdf.save());
  expect(intents[0]).toMatchObject({
    channelsMatch: false,
    declaredChannels: 3,
    profile: { channels: 1 },
  });
  expect(intents[1]).toMatchObject({ profile: null, channelsMatch: null });
});
