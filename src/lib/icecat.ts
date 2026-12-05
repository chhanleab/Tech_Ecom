// Maps an Icecat product JSON response ("data" object) into ThyNet product fields.
// Icecat data and images require attribution and must be hosted in your own storage.

export const icecatSourceLabel = "Specification source";
export const icecatSourceValue = "Icecat (icecat.biz)";

type Json = Record<string, any>;

export interface IcecatProduct {
  name: string;
  brand: string;
  description: string;
  tagline: string;
  specs: Record<string, string>;
  shortSpecs: string;
  imageUrls: string[];
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function stripHtml(value: unknown) {
  return typeof value === "string" ? value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "";
}

export function mapIcecat(data: Json, maxSpecs = 40): IcecatProduct {
  const info: Json = data?.GeneralInfo ?? {};
  const name = String(info.Title || info.ProductName || "").trim();
  const brand = String(info.Brand || "").trim();
  if (!name || !brand) throw new Error("Icecat record is missing a title or brand.");

  const description =
    stripHtml(info.Description?.LongDesc) ||
    stripHtml(info.SummaryDescription?.LongSummaryDescription) ||
    stripHtml(info.SummaryDescription?.ShortSummaryDescription);
  const tagline = stripHtml(info.SummaryDescription?.ShortSummaryDescription) || name;

  const specs: Record<string, string> = {};
  for (const group of data?.FeaturesGroups ?? []) {
    for (const feature of group?.Features ?? []) {
      const label = String(feature?.Feature?.Name?.Value ?? "").trim();
      const value = String(feature?.PresentationValue ?? feature?.LocalValue ?? feature?.Value ?? "").trim();
      if (label && value && !(label in specs) && Object.keys(specs).length < maxSpecs) specs[label] = value;
    }
  }
  const pick = (...labels: string[]) => labels.map((l) => specs[l]).find(Boolean);
  const shortSpecs =
    [pick("Display diagonal", "Screen size"), pick("Processor model", "Processor family"), pick("Internal memory", "Storage capacity", "Battery capacity")]
      .filter(Boolean)
      .join(" · ") || Object.values(specs).slice(0, 3).join(" · ");

  const urls = [data?.Image?.HighPic, data?.Image?.Pic500x500, ...(data?.Gallery ?? []).map((g: Json) => g?.Pic ?? g?.Pic500x500)];
  const imageUrls = Array.from(new Set(urls.filter((u): u is string => typeof u === "string" && u.startsWith("https://")))).slice(0, 6);

  specs[icecatSourceLabel] = icecatSourceValue;
  return { name, brand, description, tagline, specs, shortSpecs, imageUrls };
}
