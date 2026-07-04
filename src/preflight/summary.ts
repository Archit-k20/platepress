import type { PreflightFacts, PreflightReport } from "./model.js";

interface Row {
  pages: Set<number>;
  paints: number;
  purposes: Set<string>;
}
function add<K>(map: Map<K, Row>, key: K, page: number, purpose: string) {
  let row = map.get(key);
  if (!row) map.set(key, (row = { pages: new Set(), paints: 0, purposes: new Set() }));
  row.pages.add(page);
  row.paints++;
  row.purposes.add(purpose);
}
function sortedSet(values: Set<number>) {
  return [...values].sort((a, b) => a - b);
}
function inventory<K>(map: Map<K, Row>) {
  return [...map]
    .map(([name, row]) => ({
      name,
      paints: row.paints,
      pages: sortedSet(row.pages),
      purposes: [...row.purposes].sort(),
    }))
    .sort((a, b) => String(a.name).localeCompare(String(b.name)));
}
export function summarizePreflight(report: PreflightReport) {
  const families = new Map<string, Row>(),
    inks = new Map<string, Row>(),
    fontNames = new Map<string, Row>();
  let images = 0,
    inline = 0,
    masks = 0,
    minimumPpi = Infinity,
    lowestPage: number | null = null;
  let maximumCoverage = 0;
  const layouts = new Map<string, { widthPt: number; heightPt: number; pages: number[] }>();
  const issueCounts = new Map<
    string,
    { severity: string; rule: string; count: number; pages: Set<number> }
  >();
  for (const page of report.facts.pages) {
    const boxKey = JSON.stringify([page.display.width, page.display.height]);
    let layout = layouts.get(boxKey);
    if (!layout)
      layouts.set(
        boxKey,
        (layout = { widthPt: page.display.width, heightPt: page.display.height, pages: [] })
      );
    layout.pages.push(page.number);
    for (const f of page.fonts)
      add(fontNames, f.font.baseName, page.number, f.font.embedded ? "embedded" : "external");
    for (const c of page.colors) {
      add(families, c.space.family, page.number, c.purpose);
      for (const ink of c.space.colorants) add(inks, ink, page.number, c.purpose);
      if (c.space.family === "DeviceCMYK" && c.values?.length === 4) {
        maximumCoverage = Math.max(
          maximumCoverage,
          c.values.reduce((sum, x) => sum + Math.min(1, Math.max(0, x)) * 100, 0)
        );
      }
    }
    for (const i of page.images) {
      images++;
      if (i.inline) inline++;
      if (i.mask) masks++;
      if (i.ppi && i.visibleBounds) {
        const low = Math.min(i.ppi.x, i.ppi.y);
        if (low < minimumPpi) {
          minimumPpi = low;
          lowestPage = page.number;
        }
      }
    }
  }
  for (const f of report.findings) {
    const key = f.severity + "/" + f.rule;
    let row = issueCounts.get(key);
    if (!row)
      issueCounts.set(
        key,
        (row = { severity: f.severity, rule: f.rule, count: 0, pages: new Set() })
      );
    row.count++;
    if (f.page !== null) row.pages.add(f.page);
  }
  return {
    digest: report.facts.sha256,
    profile: report.profile,
    complete: report.complete,
    pass: report.pass,
    pages: report.facts.pageCount,
    inspected: report.facts.pages.length,
    layouts: [...layouts.values()],
    counts: report.counts,
    rules: [...issueCounts.values()].map((row) => ({ ...row, pages: sortedSet(row.pages) })),
    images: {
      placements: images,
      inline,
      masks,
      minimumObservedPpi: Number.isFinite(minimumPpi) ? minimumPpi : null,
      lowestPage,
    },
    fonts: inventory(fontNames),
    colorSpaces: inventory(families),
    namedInks: inventory(inks),
    maximumDirectCmykPercent: maximumCoverage,
  };
}

export function separationInventory(facts: PreflightFacts) {
  const process = ["Cyan", "Magenta", "Yellow", "Black"];
  const pages = facts.pages.map((page) => {
    const used = new Map<string, { paintOperations: number; maximumTint: number | null }>();
    let unconverted = 0,
      registration = 0,
      unknownMasks = 0;
    function record(ink: string, tint: number | null) {
      if (ink === "None" || tint === 0) return;
      const row = used.get(ink) ?? { paintOperations: 0, maximumTint: tint };
      row.paintOperations++;
      row.maximumTint =
        row.maximumTint === null || tint === null
          ? null
          : Math.max(row.maximumTint, Math.max(0, Math.min(1, tint)));
      used.set(ink, row);
    }
    for (const c of page.colors) {
      if (c.space.family === "DeviceCMYK")
        process.forEach((ink, i) => record(ink, c.values?.[i] ?? null));
      else if (c.space.family === "DeviceGray")
        record("Black", c.values?.length === 1 ? 1 - c.values[0] : null);
      else if (c.space.family === "Separation" || c.space.family === "DeviceN") {
        c.space.colorants.forEach((ink, i) => {
          const tint = c.values?.[i] ?? null;
          if (ink === "All") {
            if (tint !== 0) registration++;
            return;
          }
          record(ink, tint);
        });
      } else unconverted++;
    }
    unknownMasks = page.images.filter((i) => i.softMask).length;
    return {
      page: page.number,
      inks: [...used].sort(([a], [b]) => a.localeCompare(b)).map(([ink, row]) => ({ ink, ...row })),
      registrationPaints: registration,
      requiresColorConversion: unconverted,
      softMasks: unknownMasks,
    };
  });
  const inks = new Set(pages.flatMap((p) => p.inks.map((i) => i.ink)));
  return {
    digest: facts.sha256,
    pages,
    identifiedPlates: [...inks].sort(),
    registrationPages: pages.filter((p) => p.registrationPaints).map((p) => p.page),
    conversionPages: pages.filter((p) => p.requiresColorConversion).map((p) => p.page),
  };
}
