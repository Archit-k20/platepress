import { PDFDict, PDFName, PDFStream, type PDFObject } from "pdf-lib";
import {
  asDict,
  asName,
  dictAt,
  elements,
  entry,
  nameAt,
  numberAt,
  resource,
  textAt,
} from "./objects.js";
import type { ColorSpace, FontDescription, OutputIntent } from "./model.js";

const componentCounts: Record<string, number> = {
  DeviceGray: 1,
  DeviceRGB: 3,
  DeviceCMYK: 4,
  CalGray: 1,
  CalRGB: 3,
  Lab: 3,
  Indexed: 1,
  Separation: 1,
};
const shortNames: Record<string, string> = {
  G: "DeviceGray",
  RGB: "DeviceRGB",
  CMYK: "DeviceCMYK",
  I: "Indexed",
};

export function basicColor(family: string): ColorSpace {
  return {
    family,
    channels: Object.hasOwn(componentCounts, family) ? componentCounts[family] : null,
    colorants: [],
    alternate: null,
  };
}

export function describeColor(
  obj: PDFObject | undefined,
  resources: PDFDict | undefined,
  visited = new Set<PDFObject>()
): ColorSpace {
  if (!obj) return basicColor("Unknown");
  if (visited.has(obj) || visited.size > 16) return basicColor("Cyclic");
  visited.add(obj);
  const list = elements(obj);
  const key = asName(obj) ?? asName(list[0]) ?? "Unknown";
  const family = Object.hasOwn(shortNames, key) ? shortNames[key] : key;
  if (obj instanceof PDFName) {
    const defaults: Record<string, string> = {
      DeviceGray: "DefaultGray",
      DeviceRGB: "DefaultRGB",
      DeviceCMYK: "DefaultCMYK",
    };
    const fallback = Object.hasOwn(defaults, family)
      ? resource(resources, "ColorSpace", defaults[family])
      : undefined;
    if (fallback && fallback !== obj) return describeColor(fallback, resources, visited);
  }
  const result = basicColor(family);
  if (obj instanceof PDFName && !Object.hasOwn(componentCounts, family) && family !== "Pattern") {
    const alias = resource(resources, "ColorSpace", key);
    return alias ? describeColor(alias, resources, visited) : basicColor("Unknown");
  }
  if (family === "ICCBased") {
    const profile = asDict(list[1]);
    result.channels = numberAt(profile, "N") ?? null;
    result.alternate =
      nameAt(profile, "Alternate") ??
      (result.channels === 1
        ? "DeviceGray"
        : result.channels === 3
          ? "DeviceRGB"
          : result.channels === 4
            ? "DeviceCMYK"
            : null);
  } else if (family === "Separation" || family === "DeviceN") {
    const inks = family === "Separation" ? [list[1]] : elements(list[1]);
    result.colorants = inks.map((ink) => asName(ink) ?? "Unknown");
    result.channels = inks.length;
    result.alternate = describeColor(list[2], resources, visited).family;
  } else if (family === "Indexed") {
    result.alternate = describeColor(list[1], resources, visited).family;
  } else if (family === "Pattern" && list[1]) {
    const base = describeColor(list[1], resources, visited);
    result.alternate = base.family;
    result.channels = base.channels;
  }
  return result;
}

export function describeFont(font: PDFDict): FontDescription {
  const subtype = nameAt(font, "Subtype") ?? "Unknown";
  const descendants = elements(entry(font, "DescendantFonts")).map(asDict);
  const baseName = nameAt(font, "BaseFont") ?? nameAt(font, "Name") ?? "Unnamed";
  const parts = subtype === "Type0" ? descendants : [font];
  const embedded =
    subtype === "Type3"
      ? !!dictAt(font, "CharProcs")
      : parts.length > 0 &&
        parts.every((part) => {
          const descriptor = dictAt(part, "FontDescriptor");
          return ["FontFile", "FontFile2", "FontFile3"].some(
            (key) => entry(descriptor, key) instanceof PDFStream
          );
        });
  const encoding = entry(font, "Encoding");
  return {
    subtype,
    baseName,
    embedded,
    subset: /^[A-Z]{6}\+/.test(baseName),
    toUnicode:
      entry(font, "ToUnicode") instanceof PDFStream || entry(font, "ToUnicode") instanceof PDFName,
    encoding:
      asName(encoding) ??
      nameAt(asDict(encoding), "BaseEncoding") ??
      (encoding ? "Custom" : "BuiltIn"),
    descendants: descendants.map((part) => nameAt(part, "BaseFont") ?? "Unnamed"),
  };
}

export function describeIntents(catalog: PDFDict): OutputIntent[] {
  return elements(entry(catalog, "OutputIntents"))
    .map(asDict)
    .filter((v): v is PDFDict => !!v)
    .map((dict) => {
      const profile = entry(dict, "DestOutputProfile");
      return {
        subtype: nameAt(dict, "S") ?? "Unknown",
        identifier: textAt(dict, "OutputConditionIdentifier") ?? null,
        info: textAt(dict, "Info") ?? null,
        profile: profile instanceof PDFStream,
        profileChannels: numberAt(asDict(profile), "N") ?? null,
      };
    });
}
