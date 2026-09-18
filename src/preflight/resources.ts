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
