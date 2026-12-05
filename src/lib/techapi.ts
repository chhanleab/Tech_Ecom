const repository = "https://github.com/GetTechAPI/TechAPI";
export const sourceLabel = "Specification source";
export const licenseLabel = "Specification license";
export const specLicense = "https://creativecommons.org/licenses/by-sa/4.0/";

export function phoneRecordPath(input: string) {
  const path = input.trim().replace(/^https:\/\/github\.com\/GetTechAPI\/TechAPI\/blob\/develop\/data\//, "");
  if (!/^smartphone\/[a-z0-9_-]+\/\d{4}\/(?:[a-z0-9_-]+\/)?[a-z0-9_-]+\.json$/i.test(path)) {
    throw new Error("Choose a smartphone JSON file from the TechAPI dataset.");
  }
  return path;
}

export async function importPhone(input: string) {
  const path = phoneRecordPath(input);
  const response = await fetch(`https://raw.githubusercontent.com/GetTechAPI/TechAPI/develop/data/${path}`, {
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) throw new Error("Could not load that phone record. Check the path and try again.");
  const phone = await response.json();
  if (typeof phone?.name !== "string" || !phone.name.trim() || typeof phone.brand !== "string" || !phone.brand.trim()) {
    throw new Error("This phone record is missing its name or brand.");
  }
  const specs: Record<string, string> = {};
  if (typeof phone.soc === "string" && phone.soc) specs.Chipset = phone.soc.replace(/-/g, " ");
  if (typeof phone.ram_gb === "number") specs.RAM = `${phone.ram_gb} GB`;
  if (Array.isArray(phone.storage_options_gb)) {
    const sizes = phone.storage_options_gb.filter((n: unknown) => typeof n === "number");
    if (sizes.length) specs["Storage options"] = sizes.map((n: number) => `${n} GB`).join(", ");
  }
  const display = phone.display;
  if (typeof display?.size_inch === "number") specs.Display = `${display.size_inch}″ ${typeof display.type === "string" ? display.type : ""}`.trim();
  if (typeof display?.refresh_hz === "number") specs["Refresh rate"] = `${display.refresh_hz} Hz`;
  if (typeof phone.battery_mah === "number") specs.Battery = `${phone.battery_mah} mAh`;
  if (typeof phone.ip_rating === "string" && phone.ip_rating) specs["IP rating"] = phone.ip_rating;
  if (!Object.keys(specs).length) throw new Error("This record has no supported specifications.");
  const summary = [specs.Display, specs.RAM && `${specs.RAM} RAM`, specs.Battery].filter(Boolean).join(" · ") || Object.values(specs)[0];
  specs[sourceLabel] = `${repository}/blob/develop/data/${path}`;
  specs[licenseLabel] = specLicense;
  return { name: phone.name.trim(), brand: phone.brand[0].toUpperCase() + phone.brand.slice(1), specs, summary };
}
