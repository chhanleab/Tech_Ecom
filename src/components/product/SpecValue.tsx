import { licenseLabel, sourceLabel, specLicense } from "@/lib/techapi";

export function SpecValue({ label, value }: { label: string; value: string }) {
  if (label === sourceLabel && value.startsWith("https://github.com/GetTechAPI/TechAPI/blob/")) {
    return <a className="underline" href={value}>Data from TechAPI</a>;
  }
  if (label === licenseLabel && value === specLicense) {
    return <a className="underline" href={specLicense}>Adapted specifications · CC BY-SA 4.0</a>;
  }
  return <>{value}</>;
}
