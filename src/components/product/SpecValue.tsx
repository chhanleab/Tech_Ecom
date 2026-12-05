import { licenseLabel, sourceLabel, specLicense } from "@/lib/techapi";

export function SpecValue({ label, value }: { label: string; value: string }) {
  if (label === sourceLabel && value.startsWith("https://github.com/GetTechAPI/TechAPI/blob/")) {
    return <a className="underline" href={value}>Data from TechAPI</a>;
  }
  if (label === licenseLabel && value === specLicense) {
    return <a className="underline" href={specLicense}>Adapted specifications · CC BY-SA 4.0</a>;
  }
  if ((label === "Photo source" && value.startsWith("https://commons.wikimedia.org/")) ||
      (label === "Photo license" && /^https?:\/\/creativecommons\.org\//.test(value))) {
    return <a href={value} className="underline break-all">{label === "Photo source" ? "Wikimedia Commons file and attribution" : value}</a>;
  }
  return <>{value}</>;
}
