/**
 * Import real products from Open Icecat into the ThyNet database.
 *
 *   npx tsx scripts/import-icecat.ts            # dry run: fetch + print, writes nothing
 *   npx tsx scripts/import-icecat.ts --apply    # upload images to Vercel Blob and upsert products
 *
 * Env: ICECAT_USERNAME (required), ICECAT_API_TOKEN, ICECAT_CONTENT_TOKEN (optional),
 *      DATABASE_URL, BLOB_READ_WRITE_TOKEN (needed for --apply)
 * Input: scripts/icecat-products.json
 */
import { readFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { put } from "@vercel/blob";
import { mapIcecat, slugify } from "../src/lib/icecat";

interface Entry {
  brand?: string;
  productCode?: string;
  gtin?: string;
  category: string; // laptops | phones | audio | wearables | accessories
  priceCents: number;
  stock?: number;
  colorName?: string;
  colorHex?: string;
  storage?: string;
  ram?: string;
  badge?: "NONE" | "NEW" | "BESTSELLER" | "CUSTOMER_FAVORITE";
}

const apply = process.argv.includes("--apply");
const username = process.env.ICECAT_USERNAME;
if (!username) throw new Error("Set ICECAT_USERNAME first.");

async function fetchIcecat(entry: Entry) {
  const params = new URLSearchParams({ lang: "EN", shopname: username!, content: "" });
  if (entry.brand && entry.productCode) {
    params.set("Brand", entry.brand);
    params.set("ProductCode", entry.productCode);
  } else if (entry.gtin) params.set("GTIN", entry.gtin);
  else throw new Error("Each entry needs brand + productCode, or gtin.");
  const headers: Record<string, string> = {};
  if (process.env.ICECAT_API_TOKEN) headers["api-token"] = process.env.ICECAT_API_TOKEN;
  if (process.env.ICECAT_CONTENT_TOKEN) headers["content-token"] = process.env.ICECAT_CONTENT_TOKEN;
  const res = await fetch(`https://live.icecat.biz/api?${params}`, { headers, signal: AbortSignal.timeout(20000) });
  if (res.status === 404) throw new Error("Not in Icecat (or brand not covered by Open Icecat).");
  if (!res.ok) throw new Error(`Icecat returned HTTP ${res.status}.`);
  const json = await res.json();
  if (json?.msg && json.msg !== "OK") throw new Error(`Icecat: ${json.msg}`);
  return json.data;
}

async function hostImage(url: string, slug: string, index: number) {
  const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`Image download failed (${res.status}).`);
  const type = res.headers.get("content-type") ?? "image/jpeg";
  const ext = type.includes("png") ? "png" : type.includes("webp") ? "webp" : "jpg";
  const blob = await put(`products/${slug}-${index + 1}.${ext}`, await res.arrayBuffer(), {
    access: "public",
    contentType: type,
    addRandomSuffix: false
  });
  return blob.url;
}

async function main() {
  const entries: Entry[] = JSON.parse(readFileSync("scripts/icecat-products.json", "utf8"));
  const prisma = apply ? new PrismaClient() : null;
  let ok = 0;
  for (const entry of entries) {
    const label = `${entry.brand ?? ""} ${entry.productCode ?? entry.gtin ?? ""}`.trim();
    try {
      const product = mapIcecat(await fetchIcecat(entry));
      const slug = slugify(`${product.brand}-${product.name}`);
      console.log(`✓ ${label} → ${product.name} | ${Object.keys(product.specs).length} specs | ${product.imageUrls.length} images`);
      if (!apply) {
        console.log("  ", product.shortSpecs, "\n  ", product.imageUrls[0] ?? "(no image)");
        ok++;
        continue;
      }
      const category = await prisma!.category.findUnique({ where: { slug: entry.category } });
      if (!category) throw new Error(`Unknown category "${entry.category}".`);
      const images: string[] = [];
      for (const [i, url] of product.imageUrls.entries()) images.push(await hostImage(url, slug, i));
      const data = {
        name: product.name,
        brand: product.brand,
        tagline: product.tagline.slice(0, 190),
        description: product.description || product.name,
        shortSpecs: product.shortSpecs.slice(0, 190),
        specs: product.specs,
        images,
        badge: entry.badge ?? "NONE",
        categoryId: category.id
      };
      const saved = await prisma!.product.upsert({ where: { slug }, update: data, create: { ...data, slug } });
      const sku = `${slug}-${slugify(entry.colorName ?? "std")}`.slice(0, 90);
      const variant = {
        productId: saved.id,
        colorName: entry.colorName ?? "Standard",
        colorHex: entry.colorHex ?? "#1f2937",
        storage: entry.storage ?? null,
        ram: entry.ram ?? null,
        priceCents: entry.priceCents,
        stock: entry.stock ?? 0,
        image: images[0] ?? null
      };
      await prisma!.variant.upsert({ where: { sku }, update: variant, create: { ...variant, sku } });
      ok++;
    } catch (err) {
      console.log(`✗ ${label}: ${(err as Error).message}`);
    }
  }
  console.log(`\n${ok}/${entries.length} ${apply ? "imported" : "fetched (dry run, nothing written)"}.`);
  await prisma?.$disconnect();
}

main();
