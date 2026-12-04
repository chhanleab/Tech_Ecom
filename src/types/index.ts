export interface ProductVariantDTO {
  id: string;
  sku: string;
  productId: string;
  colorName: string;
  colorHex: string;
  storage: string | null;
  ram: string | null;
  priceCents: number;
  compareAt: number | null;
  stock: number;
  image: string | null;
}

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  brand: string;
  tagline: string;
  description: string;
  shortSpecs: string;
  badge: "NONE" | "NEW" | "BESTSELLER" | "CUSTOMER_FAVORITE";
  featured: boolean;
  ratingAvg: number;
  reviewCount: number;
  specs: Record<string, string>;
  images: string[];
  category: {
    id: string;
    name: string;
    slug: string;
  };
  variants: ProductVariantDTO[];
}

export interface CartItem {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  variantLabel: string;
  priceCents: number;
  image: string;
  quantity: number;
  maxStock: number;
}
