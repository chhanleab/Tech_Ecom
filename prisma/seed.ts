import { PrismaClient, ProductBadge } from "@prisma/client";

const prisma = new PrismaClient();

const IMG = {
  laptop1: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=85",
  laptop2: "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=1200&q=85",
  laptop3: "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=1200&q=85",
  phone1: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=1200&q=85",
  phone2: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=1200&q=85",
  phone3: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=85",
  audio1: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=85",
  audio2: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1200&q=85",
  audio3: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=1200&q=85",
  wearable1: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=85",
  wearable2: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=1200&q=85",
  acc1: "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=1200&q=85",
  acc2: "https://images.unsplash.com/photo-1625723044792-44de16ccb4e9?auto=format&fit=crop&w=1200&q=85",
  acc3: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=1200&q=85"
};

async function main() {
  const reviewer1 = await prisma.user.upsert({
    where: { email: "marcus@studio.io" },
    update: {},
    create: { email: "marcus@studio.io", name: "Marcus Chen" }
  });

  const reviewer2 = await prisma.user.upsert({
    where: { email: "claire@atelier.co" },
    update: {},
    create: { email: "claire@atelier.co", name: "Claire Beaumont" }
  });

  await prisma.promoCode.createMany({
    skipDuplicates: true,
    data: [
      { code: "VOLTA10", discountPercent: 10, minOrderCents: 0, active: true },
      { code: "WELCOME50", discountCents: 5000, minOrderCents: 30000, active: true }
    ]
  });

  const categoriesData = [
    { name: "Laptops", slug: "laptops", description: "CNC-milled workstations engineered for sustained silent output.", image: IMG.laptop1, sortOrder: 1 },
    { name: "Phones", slug: "phones", description: "Titanium flagship handsets with reference-grade optics.", image: IMG.phone1, sortOrder: 2 },
    { name: "Audio", slug: "audio", description: "Acoustic monitors, planar headphones, and studio wireless earbuds.", image: IMG.audio1, sortOrder: 3 },
    { name: "Wearables", slug: "wearables", description: "Sapphire-crystal chronographs and biometric health rings.", image: IMG.wearable1, sortOrder: 4 },
    { name: "Accessories", slug: "accessories", description: "GaN power architecture, Thunderbolt docks, and precision input.", image: IMG.acc2, sortOrder: 5 }
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoriesData) {
    const created = await prisma.category.upsert({ where: { slug: cat.slug }, update: {}, create: cat });
    categories[cat.slug] = created.id;
  }

  const catalog = [
    // LAPTOPS (7)
    {
      name: "AetherBook Pro 16",
      slug: "aetherbook-pro-16",
      brand: "Aether",
      category: "laptops",
      tagline: "Desktop workstation throughput in a 16.8mm unibody.",
      description: "Machined from a single block of recycled aerospace aluminum, AetherBook Pro 16 pairs a 16-core neural processor with a 120Hz Tandem OLED reference display.",
      shortSpecs: "M4 Max · 36GB RAM · 16.2\" Tandem OLED",
      badge: ProductBadge.BESTSELLER,
      featured: true,
      ratingAvg: 4.9,
      reviewCount: 142,
      images: [IMG.laptop1, IMG.laptop2],
      specs: { Processor: "Aether M4 Max 16-Core", Display: "16.2\" 3456x2234 120Hz OLED", Battery: "Up to 22 hours", Weight: "2.14 kg", Ports: "3x Thunderbolt 5, HDMI 2.1, SDXC" },
      variants: [
        { sku: "AET-16-SLV-1TB", colorName: "Raw Silver", colorHex: "#D4D4D8", storage: "1TB", ram: "36GB", priceCents: 249900, stock: 18 },
        { sku: "AET-16-OBS-1TB", colorName: "Obsidian Anodized", colorHex: "#1C1C1E", storage: "1TB", ram: "36GB", priceCents: 249900, stock: 14 },
        { sku: "AET-16-OBS-2TB", colorName: "Obsidian Anodized", colorHex: "#1C1C1E", storage: "2TB", ram: "64GB", priceCents: 319900, stock: 7 }
      ]
    },
    {
      name: "AetherBook Air 14",
      slug: "aetherbook-air-14",
      brand: "Aether",
      category: "laptops",
      tagline: "Fanless silence at 1.18 kilograms.",
      description: "Designed for architects and writers on the move, delivering 18 hours of real-world battery life with zero acoustic footprint.",
      shortSpecs: "M4 Chip · 16GB RAM · 14.2\" Liquid Retina",
      badge: ProductBadge.CUSTOMER_FAVORITE,
      featured: true,
      ratingAvg: 4.8,
      reviewCount: 218,
      images: [IMG.laptop2, IMG.laptop3],
      specs: { Processor: "Aether M4 10-Core", Display: "14.2\" 2880x1864 IPS", Battery: "Up to 18 hours", Weight: "1.18 kg", Ports: "2x Thunderbolt 4, MagCharge" },
      variants: [
        { sku: "AET-14-SND-512", colorName: "Warm Sand", colorHex: "#D6CFC2", storage: "512GB", ram: "16GB", priceCents: 129900, stock: 25 },
        { sku: "AET-14-SLV-1TB", colorName: "Raw Silver", colorHex: "#D4D4D8", storage: "1TB", ram: "24GB", priceCents: 159900, stock: 19 }
      ]
    },
    {
      name: "Kova Studio X15",
      slug: "kova-studio-x15",
      brand: "Kova",
      category: "laptops",
      tagline: "Color-calibrated 4K OLED for cinema grading.",
      description: "Factory-calibrated to Delta-E < 0.8 across 100% DCI-P3, equipped with discrete RTX studio graphics and vapor-chamber cooling.",
      shortSpecs: "Core Ultra 9 · 32GB · 15.6\" 4K OLED",
      badge: ProductBadge.NEW,
      featured: false,
      ratingAvg: 4.7,
      reviewCount: 64,
      images: [IMG.laptop3, IMG.laptop1],
      specs: { Processor: "Core Ultra 9 285H", Display: "15.6\" 3840x2400 OLED", Battery: "Up to 14 hours", Weight: "1.85 kg", Ports: "2x USB4, USB-A, Full SD" },
      variants: [
        { sku: "KOV-X15-GRP-1TB", colorName: "Graphite", colorHex: "#2E2E32", storage: "1TB", ram: "32GB", priceCents: 219900, stock: 12 },
        { sku: "KOV-X15-GRP-2TB", colorName: "Graphite", colorHex: "#2E2E32", storage: "2TB", ram: "64GB", priceCents: 269900, stock: 5 }
      ]
    },
    {
      name: "Nordic One Carbon 13",
      slug: "nordic-one-carbon-13",
      brand: "Nordic",
      category: "laptops",
      tagline: "Weighs less than a hardcover monograph.",
      description: "Forged carbon-magnesium chassis weighing just 940 grams with tactile low-travel mechanical scissor keys.",
      shortSpecs: "Snapdragon X Elite · 16GB · 940g",
      badge: ProductBadge.NONE,
      featured: false,
      ratingAvg: 4.6,
      reviewCount: 41,
      images: [IMG.laptop1, IMG.laptop3],
      specs: { Processor: "X Elite 12-Core", Display: "13.3\" 2.8K Matte OLED", Battery: "Up to 24 hours", Weight: "0.94 kg", Ports: "2x USB4" },
      variants: [
        { sku: "NRD-C13-MAT-512", colorName: "Matte Carbon", colorHex: "#18181B", storage: "512GB", ram: "16GB", priceCents: 139900, stock: 15 }
      ]
    },
    {
      name: "Kova Blade 16 Workstation",
      slug: "kova-blade-16-workstation",
      brand: "Kova",
      category: "laptops",
      tagline: "Dual-mode Mini-LED display for 3D & AI workloads.",
      description: "Switch seamlessly between 4K 120Hz for mastering and FHD+ 240Hz for real-time simulation.",
      shortSpecs: "Ryzen AI 9 HX · 64GB · Dual-Mode Mini-LED",
      badge: ProductBadge.NONE,
      featured: false,
      ratingAvg: 4.8,
      reviewCount: 53,
      images: [IMG.laptop3, IMG.laptop2],
      specs: { Processor: "Ryzen AI 9 HX 370", Display: "16\" Dual-Mode Mini-LED", Battery: "Up to 11 hours", Weight: "2.25 kg", Ports: "USB4, 3x USB-A, HDMI 2.1" },
      variants: [
        { sku: "KOV-B16-BLK-2TB", colorName: "Anodized Black", colorHex: "#111111", storage: "2TB", ram: "64GB", priceCents: 289900, stock: 8 }
      ]
    },
    {
      name: "Monolith Fold 17",
      slug: "monolith-fold-17",
      brand: "Monolith",
      category: "laptops",
      tagline: "Seamless 17.3-inch foldable canvas.",
      description: "Unfolds from a compact 12-inch folio into a panoramic 17.3-inch workspace with magnetic Bluetooth keyboard.",
      shortSpecs: "Core Ultra 7 · 32GB · 17.3\" Foldable OLED",
      badge: ProductBadge.NEW,
      featured: false,
      ratingAvg: 4.5,
      reviewCount: 29,
      images: [IMG.laptop2, IMG.laptop1],
      specs: { Processor: "Core Ultra 7 258V", Display: "17.3\" Foldable POLED", Battery: "Up to 13 hours", Weight: "1.45 kg", Ports: "2x Thunderbolt 4" },
      variants: [
        { sku: "MON-F17-SLT-1TB", colorName: "Slate", colorHex: "#475569", storage: "1TB", ram: "32GB", priceCents: 259900, stock: 6 }
      ]
    },
    {
      name: "AetherBook Mini 12",
      slug: "aetherbook-mini-12",
      brand: "Aether",
      category: "laptops",
      tagline: "Pocketable field terminal for writers & coders.",
      description: "Compact 12.5-inch aspect-ratio 3:2 display with all-day cellular 5G connectivity built right into the hinge.",
      shortSpecs: "M4 · 16GB · 12.5\" 3:2 Retina + 5G",
      badge: ProductBadge.NONE,
      featured: false,
      ratingAvg: 4.7,
      reviewCount: 88,
      images: [IMG.laptop1, IMG.laptop2],
      specs: { Processor: "Aether M4", Display: "12.5\" 2560x1700 3:2", Battery: "Up to 19 hours", Weight: "1.02 kg", Ports: "2x Thunderbolt 4, eSIM" },
      variants: [
        { sku: "AET-12-SLV-512", colorName: "Raw Silver", colorHex: "#D4D4D8", storage: "512GB", ram: "16GB", priceCents: 114900, stock: 22 }
      ]
    },

    // PHONES (6)
    {
      name: "Volta Phone 1 Pro",
      slug: "volta-phone-1-pro",
      brand: "VOLTA",
      category: "phones",
      tagline: "Grade-5 titanium with a 1-inch Leica-tuned sensor.",
      description: "Brushed titanium frame, matte ceramic back glass, and a dedicated physical shutter dial for instantaneous RAW capture.",
      shortSpecs: "6.3\" LTPO 120Hz · 1\" Main Sensor · Titanium",
      badge: ProductBadge.BESTSELLER,
      featured: true,
      ratingAvg: 4.9,
      reviewCount: 310,
      images: [IMG.phone1, IMG.phone2],
      specs: { Display: "6.3\" 1-120Hz LTPO OLED", Camera: "50MP 1-inch + 50MP 5x Periscope", Chip: "V1 Silicon 3nm", Battery: "5100mAh · 45W Qi2", Protection: "IP68 Ceramic Shield" },
      variants: [
        { sku: "VLT-P1P-NAT-256", colorName: "Natural Titanium", colorHex: "#B5AFA6", storage: "256GB", ram: "12GB", priceCents: 109900, stock: 30 },
        { sku: "VLT-P1P-OBS-512", colorName: "Obsidian Titanium", colorHex: "#1E1E20", storage: "512GB", ram: "12GB", priceCents: 124900, stock: 24 },
        { sku: "VLT-P1P-BLU-1TB", colorName: "Cobalt Titanium", colorHex: "#1D4ED8", storage: "1TB", ram: "16GB", priceCents: 144900, stock: 10 }
      ]
    },
    {
      name: "Volta Phone 1 Max",
      slug: "volta-phone-1-max",
      brand: "VOLTA",
      category: "phones",
      tagline: "Expansive 6.9-inch cinema glass & two-day endurance.",
      description: "Everything in the 1 Pro scaled to a borderless 6.9-inch LTPO panel with a 5800mAh silicon-carbon battery.",
      shortSpecs: "6.9\" LTPO OLED · 5800mAh · 5x Telephoto",
      badge: ProductBadge.CUSTOMER_FAVORITE,
      featured: false,
      ratingAvg: 4.9,
      reviewCount: 195,
      images: [IMG.phone2, IMG.phone1],
      specs: { Display: "6.9\" 1-120Hz LTPO OLED", Camera: "50MP 1-inch + 50MP 5x Periscope", Chip: "V1 Silicon 3nm", Battery: "5800mAh · 65W Wired", Protection: "IP68 Ceramic Shield" },
      variants: [
        { sku: "VLT-P1M-NAT-256", colorName: "Natural Titanium", colorHex: "#B5AFA6", storage: "256GB", ram: "16GB", priceCents: 124900, stock: 18 },
        { sku: "VLT-P1M-OBS-512", colorName: "Obsidian Titanium", colorHex: "#1E1E20", storage: "512GB", ram: "16GB", priceCents: 139900, stock: 15 }
      ]
    },
    {
      name: "Aether Phone Air",
      slug: "aether-phone-air",
      brand: "Aether",
      category: "phones",
      tagline: "5.5mm featherweight minimalism.",
      description: "Sculpted aluminum-glass unibody weighing just 146 grams, engineered for effortless one-handed ergonomics.",
      shortSpecs: "6.1\" OLED · 5.5mm Thin · 146g",
      badge: ProductBadge.NEW,
      featured: false,
      ratingAvg: 4.7,
      reviewCount: 112,
      images: [IMG.phone3, IMG.phone1],
      specs: { Display: "6.1\" 120Hz OLED", Camera: "48MP Fusion Dual", Chip: "Aether A18", Battery: "4400mAh", Protection: "IP68" },
      variants: [
        { sku: "AET-PA-CHK-128", colorName: "Chalk White", colorHex: "#F4F1EC", storage: "128GB", ram: "8GB", priceCents: 79900, stock: 35 },
        { sku: "AET-PA-SLT-256", colorName: "Slate Blue", colorHex: "#4B648A", storage: "256GB", ram: "8GB", priceCents: 89900, stock: 28 }
      ]
    },
    {
      name: "Monolith Fold Pocket",
      slug: "monolith-fold-pocket",
      brand: "Monolith",
      category: "phones",
      tagline: "Full tablet canvas that disappears into a coat pocket.",
      description: "Zero-gap teardrop titanium hinge opens to an 8.0-inch square productivity canvas.",
      shortSpecs: "8.0\" Inner LTPO · 6.4\" Cover · 236g",
      badge: ProductBadge.NONE,
      featured: false,
      ratingAvg: 4.6,
      reviewCount: 74,
      images: [IMG.phone2, IMG.phone3],
      specs: { Display: "8.0\" Inner + 6.4\" Cover OLED", Camera: "50MP Triple Array", Chip: "Snapdragon 8 Elite", Battery: "5000mAh", Protection: "IPX8" },
      variants: [
        { sku: "MON-FP-BLK-512", colorName: "Carbon Black", colorHex: "#171717", storage: "512GB", ram: "16GB", priceCents: 179900, stock: 9 }
      ]
    },
    {
      name: "Nordic Pure 9",
      slug: "nordic-pure-9",
      brand: "Nordic",
      category: "phones",
      tagline: "Distraction-free monochrome e-ink + OLED hybrid mode.",
      description: "Hardware toggle switches the display into a paper-like low-blue-light reading mode with 5-day battery standby.",
      shortSpecs: "6.2\" PaperMatte OLED · Clean OS · 5000mAh",
      badge: ProductBadge.NONE,
      featured: false,
      ratingAvg: 4.8,
      reviewCount: 91,
      images: [IMG.phone3, IMG.phone2],
      specs: { Display: "6.2\" Anti-Glare OLED", Camera: "50MP Dual", Chip: "Tensor G4", Battery: "5000mAh", Protection: "IP68" },
      variants: [
        { sku: "NRD-P9-STN-256", colorName: "Limestone", colorHex: "#D8D3C8", storage: "256GB", ram: "12GB", priceCents: 69900, stock: 21 }
      ]
    },
    {
      name: "Kova CinePhone X",
      slug: "kova-cinephone-x",
      brand: "Kova",
      category: "phones",
      tagline: "4K 120fps ProRes external SSD recording.",
      description: "Built for mobile cinematographers with native LUT monitoring and 21:9 CinemaWide 4K OLED glass.",
      shortSpecs: "6.5\" 4K OLED · ProRes Log · 3.5mm Jack",
      badge: ProductBadge.NONE,
      featured: false,
      ratingAvg: 4.7,
      reviewCount: 48,
      images: [IMG.phone1, IMG.phone3],
      specs: { Display: "6.5\" 21:9 4K 120Hz", Camera: "Triple Zeiss T* 50MP", Chip: "Snapdragon 8 Elite", Battery: "5200mAh", Protection: "IP68" },
      variants: [
        { sku: "KOV-CPX-BLK-512", colorName: "Matte Black", colorHex: "#141414", storage: "512GB", ram: "16GB", priceCents: 134900, stock: 11 }
      ]
    },

    // AUDIO (7)
    {
      name: "Volta Acoustic One",
      slug: "volta-acoustic-one",
      brand: "VOLTA",
      category: "audio",
      tagline: "40mm beryllium drivers with adaptive silence.",
      description: "Lambskin memory-foam cushions, CNC aluminum yokes, and lossless USB-C DAC playback up to 24-bit/192kHz.",
      shortSpecs: "40mm Beryllium · -45dB ANC · 45h Battery",
      badge: ProductBadge.BESTSELLER,
      featured: true,
      ratingAvg: 4.9,
      reviewCount: 420,
      images: [IMG.audio1, IMG.audio2],
      specs: { Driver: "40mm Custom Beryllium", ANC: "8-Mic Hybrid Adaptive", Battery: "45 hours (ANC On)", Codecs: "aptX Lossless, LDAC, AAC, USB-C", Weight: "268g" },
      variants: [
        { sku: "VLT-AO-SND", colorName: "Warm Alabaster", colorHex: "#E8E2D5", priceCents: 39900, stock: 40 },
        { sku: "VLT-AO-OBS", colorName: "Obsidian", colorHex: "#1A1A1A", priceCents: 39900, stock: 34 },
        { sku: "VLT-AO-SLV", colorName: "Brushed Silver", colorHex: "#CBD5E1", priceCents: 39900, stock: 19 }
      ]
    },
    {
      name: "Volta Pods Studio",
      slug: "volta-pods-studio",
      brand: "VOLTA",
      category: "audio",
      tagline: "Dual-driver acoustic precision in an anodized pebble case.",
      description: "11mm dynamic woofer paired with a planar tweeter delivers reference studio separation in a pocketable IP55 shell.",
      shortSpecs: "Dual-Driver · Spatial Head-Tracking · 32h Total",
      badge: ProductBadge.CUSTOMER_FAVORITE,
      featured: true,
      ratingAvg: 4.8,
      reviewCount: 285,
      images: [IMG.audio3, IMG.audio1],
      specs: { Driver: "11mm Dynamic + Micro Planar", ANC: "Adaptive Transparency & ANC", Battery: "8h Buds / 32h Case", WaterResistance: "IP55", Weight: "4.8g per bud" },
      variants: [
        { sku: "VLT-PS-WHT", colorName: "Chalk", colorHex: "#F4F1EC", priceCents: 22900, stock: 50 },
        { sku: "VLT-PS-GRP", colorName: "Graphite", colorHex: "#27272A", priceCents: 22900, stock: 42 }
      ]
    },
    {
      name: "Nordic Planar Open-Back",
      slug: "nordic-planar-open-back",
      brand: "Nordic",
      category: "audio",
      tagline: "Wide holographic soundstage for critical listening.",
      description: "Ultra-thin 2-micron planar magnetic diaphragm housed in sustainable American walnut earcups.",
      shortSpecs: "100mm Planar Magnetic · Open-Back · Walnut",
      badge: ProductBadge.NEW,
      featured: false,
      ratingAvg: 4.9,
      reviewCount: 67,
      images: [IMG.audio2, IMG.audio1],
      specs: { Driver: "100mm Planar Magnetic", Impedance: "32 Ohms", Cable: "4.4mm Balanced + 6.35mm", Weight: "340g" },
      variants: [
        { sku: "NRD-POB-WAL", colorName: "Smoked Walnut", colorHex: "#5C4033", priceCents: 54900, stock: 14 }
      ]
    },
    {
      name: "Monolith Soundbar Atelier",
      slug: "monolith-soundbar-atelier",
      brand: "Monolith",
      category: "audio",
      tagline: "Architectural acoustic fabric meets 7.1.2 Dolby Atmos.",
      description: "Eleven discrete Class-D amplifiers wrapped in Kvadrat wool textile with room-calibration microphones.",
      shortSpecs: "11 Drivers · Dolby Atmos · AirPlay 2 & HDMI eARC",
      badge: ProductBadge.NONE,
      featured: false,
      ratingAvg: 4.8,
      reviewCount: 84,
      images: [IMG.audio2, IMG.audio3],
      specs: { Channels: "7.1.2 Dolby Atmos", Power: "450W RMS", Connectivity: "HDMI eARC, Wi-Fi 6, Bluetooth 5.3", Dimensions: "110 x 7.5 x 12 cm" },
      variants: [
        { sku: "MON-SBA-OAT", colorName: "Oatmeal Wool", colorHex: "#DCD6C8", priceCents: 89900, stock: 12 },
        { sku: "MON-SBA-CHR", colorName: "Charcoal Wool", colorHex: "#262626", priceCents: 89900, stock: 10 }
      ]
    },
    {
      name: "Aether Field Speaker",
      slug: "aether-field-speaker",
      brand: "Aether",
      category: "audio",
      tagline: "360-degree omnidirectional sound with leather strap.",
      description: "IP67 weather-sealed aluminum cylinder delivering rich bass down to 48Hz for 24 continuous hours.",
      shortSpecs: "360° Sound · IP67 Waterproof · 24h Battery",
      badge: ProductBadge.NONE,
      featured: false,
      ratingAvg: 4.7,
      reviewCount: 152,
      images: [IMG.audio1, IMG.audio3],
      specs: { Output: "60W Bi-Amped", Battery: "24 hours", Protection: "IP67 Dust & Water", Weight: "1.1 kg" },
      variants: [
        { sku: "AET-FS-SLV", colorName: "Anodized Silver", colorHex: "#D1D5DB", priceCents: 27900, stock: 26 }
      ]
    },
    {
      name: "Kova Reference Monitors (Pair)",
      slug: "kova-reference-monitors",
      brand: "Kova",
      category: "audio",
      tagline: "Nearfield desktop studio accuracy.",
      description: "4.5-inch woven Kevlar woofers and silk-dome tweeters with built-in DSP boundary EQ switches.",
      shortSpecs: "Bi-Amped 120W · Kevlar Woofer · XLR / USB-C",
      badge: ProductBadge.NONE,
      featured: false,
      ratingAvg: 4.9,
      reviewCount: 59,
      images: [IMG.audio2, IMG.audio1],
      specs: { FrequencyResponse: "45Hz - 22kHz (±1.5dB)", Inputs: "Balanced TRS, RCA, USB-C DAC", Power: "120W Class-D" },
      variants: [
        { sku: "KOV-RM-MAT", colorName: "Matte Black", colorHex: "#18181B", priceCents: 44900, stock: 16 }
      ]
    },
    {
      name: "Volta Pods Open",
      slug: "volta-pods-open",
      brand: "VOLTA",
      category: "audio",
      tagline: "Featherlight open-ear comfort for all-day calls.",
      description: "Zero ear-canal pressure with directional acoustic beam-forming and dual-device multipoint.",
      shortSpecs: "Open-Ear Fit · Quad-Mic AI Call · 28h Battery",
      badge: ProductBadge.NEW,
      featured: false,
      ratingAvg: 4.6,
      reviewCount: 73,
      images: [IMG.audio3, IMG.audio2],
      specs: { Driver: "14.2mm Bio-Cellulose", Battery: "7h Buds / 28h Case", Protection: "IP54" },
      variants: [
        { sku: "VLT-PO-SND", colorName: "Sandstone", colorHex: "#D5CEC0", priceCents: 16900, stock: 38 }
      ]
    },

    // WEARABLES (6)
    {
      name: "Volta Chrono Titanium",
      slug: "volta-chrono-titanium",
      brand: "VOLTA",
      category: "wearables",
      tagline: "Sapphire glass, dual-frequency GPS, 10-day battery.",
      description: "Grade-5 brushed titanium bezel, 2000-nit LTPO sapphire display, ECG, HRV, and offline topographic maps.",
      shortSpecs: "45mm Titanium · Sapphire · 10-Day Battery",
      badge: ProductBadge.BESTSELLER,
      featured: true,
      ratingAvg: 4.9,
      reviewCount: 244,
      images: [IMG.wearable1, IMG.wearable2],
      specs: { Case: "45mm Grade-5 Titanium", Glass: "Domed Sapphire Crystal", Battery: "Up to 10 days", WaterRating: "10 ATM / 100m", Sensors: "ECG, SpO2, Skin Temp, Dual-Band GPS" },
      variants: [
        { sku: "VLT-CT-NAT", colorName: "Natural Titanium + Fluoroelastomer", colorHex: "#B5AFA6", priceCents: 49900, stock: 22 },
        { sku: "VLT-CT-OBS", colorName: "DLC Black + Milanese Loop", colorHex: "#18181B", priceCents: 54900, stock: 15 }
      ]
    },
    {
      name: "Volta Ring Horizon",
      slug: "volta-ring-horizon",
      brand: "VOLTA",
      category: "wearables",
      tagline: "24/7 sleep & recovery telemetry in 2.6mm of titanium.",
      description: "Screen-free biometric intelligence tracking sleep stages, readiness, and resting heart rate with zero subscription fees.",
      shortSpecs: "2.6mm Thin · 7-Day Battery · No Subscription",
      badge: ProductBadge.CUSTOMER_FAVORITE,
      featured: false,
      ratingAvg: 4.8,
      reviewCount: 318,
      images: [IMG.wearable2, IMG.wearable1],
      specs: { Material: "PVD-Coated Titanium", Battery: "Up to 7 days", WaterRating: "IP68 / 100m", Weight: "2.4g - 3.0g" },
      variants: [
        { sku: "VLT-RH-SLV", colorName: "Brushed Silver", colorHex: "#D4D4D8", priceCents: 29900, stock: 45 },
        { sku: "VLT-RH-GLD", colorName: "Champagne Gold", colorHex: "#D4AF37", priceCents: 34900, stock: 29 },
        { sku: "VLT-RH-BLK", colorName: "Stealth Black", colorHex: "#1E1E1E", priceCents: 29900, stock: 37 }
      ]
    },
    {
      name: "Aether Watch SE 41",
      slug: "aether-watch-se-41",
      brand: "Aether",
      category: "wearables",
      tagline: "Essential fitness and notifications in recycled aluminum.",
      description: "Lightweight everyday companion with crash detection, swim tracking, and quick-release woven bands.",
      shortSpecs: "41mm Aluminum · Always-On OLED · 36h Battery",
      badge: ProductBadge.NONE,
      featured: false,
      ratingAvg: 4.7,
      reviewCount: 164,
      images: [IMG.wearable1, IMG.wearable2],
      specs: { Case: "41mm Recycled Aluminum", Battery: "36 hours", WaterRating: "50m Swimproof" },
      variants: [
        { sku: "AET-W41-STR", colorName: "Starlight", colorHex: "#E7E2D8", priceCents: 24900, stock: 33 }
      ]
    },
    {
      name: "Nordic Apex Ultra 49",
      slug: "nordic-apex-ultra-49",
      brand: "Nordic",
      category: "wearables",
      tagline: "Built for alpine expeditions and sub-zero endurance.",
      description: "MIL-STD-810H tested titanium housing with physical programmable action button and 21-day expedition mode.",
      shortSpecs: "49mm Titanium · 21-Day Battery · Dive Computer",
      badge: ProductBadge.NEW,
      featured: false,
      ratingAvg: 4.9,
      reviewCount: 52,
      images: [IMG.wearable2, IMG.wearable1],
      specs: { Case: "49mm Grade-5 Titanium", Battery: "21 days normal / 60h GPS", WaterRating: "EN13319 Dive 40m" },
      variants: [
        { sku: "NRD-AU49-TIT", colorName: "Raw Titanium", colorHex: "#9CA3AF", priceCents: 74900, stock: 12 }
      ]
    },
    {
      name: "Monolith Vision Frames",
      slug: "monolith-vision-frames",
      brand: "Monolith",
      category: "wearables",
      tagline: "Acetate eyewear with open-ear audio & 12MP POV camera.",
      description: "Hand-polished Italian acetate frames weighing 44g with subtle micro-LED capture indicator and polarized Zeiss lenses.",
      shortSpecs: "Italian Acetate · 12MP POV · Open-Ear Audio",
      badge: ProductBadge.NEW,
      featured: false,
      ratingAvg: 4.6,
      reviewCount: 89,
      images: [IMG.wearable1, IMG.wearable2],
      specs: { Frame: "Mazzucchelli Acetate", Camera: "12MP Ultra-Wide", Audio: "5-Mic Array + Directional Speakers", Weight: "44g" },
      variants: [
        { sku: "MON-VF-TRT", colorName: "Warm Tortoise", colorHex: "#5B3A29", priceCents: 32900, stock: 19 },
        { sku: "MON-VF-BLK", colorName: "Jet Black", colorHex: "#141414", priceCents: 32900, stock: 24 }
      ]
    },
    {
      name: "Kova Pulse Band",
      slug: "kova-pulse-band",
      brand: "Kova",
      category: "wearables",
      tagline: "Minimalist knit biometric strap for athletes.",
      description: "Worn on the wrist or bicep, capturing continuous 100Hz optical heart rate and strain metrics during training.",
      shortSpecs: "100Hz Optical HR · Knit Strap · 14-Day Battery",
      badge: ProductBadge.NONE,
      featured: false,
      ratingAvg: 4.6,
      reviewCount: 103,
      images: [IMG.wearable2, IMG.wearable1],
      specs: { Battery: "14 days", WaterRating: "IP68", Weight: "19g" },
      variants: [
        { sku: "KOV-PB-SLT", colorName: "Slate Knit", colorHex: "#475569", priceCents: 17900, stock: 31 }
      ]
    },

    // ACCESSORIES (6)
    {
      name: "Volta GaN Prime 140W",
      slug: "volta-gan-prime-140w",
      brand: "VOLTA",
      category: "accessories",
      tagline: "One compact wall brick for your laptop, phone, and buds.",
      description: "Gallium Nitride III power architecture with dynamic load balancing across 3x USB-C PD 3.1 ports and folding prongs.",
      shortSpecs: "140W PD 3.1 · 3x USB-C · Folding Prongs",
      badge: ProductBadge.BESTSELLER,
      featured: false,
      ratingAvg: 4.9,
      reviewCount: 512,
      images: [IMG.acc2, IMG.acc1],
      specs: { MaxOutput: "140W Single Port", Ports: "3x USB-C PD 3.1 + 1x USB-A", Dimensions: "73 x 73 x 29 mm", Weight: "245g" },
      variants: [
        { sku: "VLT-GAN-WHT", colorName: "Matte Chalk", colorHex: "#F4F1EC", priceCents: 9900, stock: 65 },
        { sku: "VLT-GAN-BLK", colorName: "Matte Obsidian", colorHex: "#18181B", priceCents: 9900, stock: 58 }
      ]
    },
    {
      name: "Volta Thunderbolt 5 Dock",
      slug: "volta-thunderbolt-5-dock",
      brand: "VOLTA",
      category: "accessories",
      tagline: "120Gbps single-cable desktop expansion in milled aluminum.",
      description: "Drives dual 8K displays, delivers 140W host charging, and adds 2.5GbE Ethernet plus UHS-II SD slots.",
      shortSpecs: "Thunderbolt 5 · 140W Host · 11 Ports",
      badge: ProductBadge.NEW,
      featured: false,
      ratingAvg: 4.8,
      reviewCount: 64,
      images: [IMG.acc2, IMG.acc3],
      specs: { Bandwidth: "Up to 120Gbps", HostPower: "140W", Ports: "4x TB5, 3x USB-A 10Gbps, 2.5GbE, SD/microSD UHS-II" },
      variants: [
        { sku: "VLT-TB5-SLV", colorName: "Space Silver", colorHex: "#CBD5E1", priceCents: 34900, stock: 20 }
      ]
    },
    {
      name: "Keychron x Volta Q1 Pro",
      slug: "keychron-volta-q1-pro",
      brand: "VOLTA",
      category: "accessories",
      tagline: "75% gasket-mounted CNC aluminum mechanical keyboard.",
      description: "Double-gasket acoustic dampening, PBT keycaps in warm editorial off-white, QMK/VIA programmability, and tactile switches.",
      shortSpecs: "75% Gasket CNC · PBT Keycaps · Bluetooth / USB-C",
      badge: ProductBadge.CUSTOMER_FAVORITE,
      featured: false,
      ratingAvg: 4.9,
      reviewCount: 230,
      images: [IMG.acc3, IMG.acc2],
      specs: { Layout: "75% (82 Keys + Rotary Knob)", Case: "6063 CNC Aluminum", Switches: "Hot-swappable Tactile Banana", Battery: "4000mAh (100h)" },
      variants: [
        { sku: "VLT-Q1-CRM", colorName: "Alabaster & Cobalt", colorHex: "#EAE5DC", priceCents: 19900, stock: 27 },
        { sku: "VLT-Q1-OBS", colorName: "Obsidian", colorHex: "#1C1C1E", priceCents: 19900, stock: 21 }
      ]
    },
    {
      name: "Aether MagStand 3-in-1",
      slug: "aether-magstand-3-in-1",
      brand: "Aether",
      category: "accessories",
      tagline: "Weighted solid-steel Qi2 valet stand.",
      description: "Fast-charges phone, watch, and earbuds simultaneously with a machined steel base that stays planted during one-handed removal.",
      shortSpecs: "Qi2 15W Fast Charge · Weighted Steel · USB-C",
      badge: ProductBadge.NONE,
      featured: false,
      ratingAvg: 4.8,
      reviewCount: 178,
      images: [IMG.acc1, IMG.acc2],
      specs: { Output: "15W Qi2 + 5W Watch + 5W Buds", Material: "Stainless Steel & Microfiber", Weight: "680g" },
      variants: [
        { sku: "AET-MS3-SND", colorName: "Sandstone & Steel", colorHex: "#D6CFC2", priceCents: 13900, stock: 34 }
      ]
    },
    {
      name: "Nordic NVMe MagDrive 2TB",
      slug: "nordic-nvme-magdrive-2tb",
      brand: "Nordic",
      category: "accessories",
      tagline: "Snaps magnetically onto your phone for ProRes capture.",
      description: "2000MB/s USB 3.2 Gen 2x2 transfer speeds inside a finned aluminum heatsink shell.",
      shortSpecs: "2000MB/s Read/Write · Magnetic · 2TB / 4TB",
      badge: ProductBadge.NONE,
      featured: false,
      ratingAvg: 4.8,
      reviewCount: 95,
      images: [IMG.acc2, IMG.acc1],
      specs: { Speed: "Up to 2000MB/s", Interface: "USB-C 20Gbps", DropRating: "2 meters" },
      variants: [
        { sku: "NRD-MD-2TB", colorName: "Titanium Grey", colorHex: "#71717A", storage: "2TB", priceCents: 18900, stock: 25 },
        { sku: "NRD-MD-4TB", colorName: "Titanium Grey", colorHex: "#71717A", storage: "4TB", priceCents: 31900, stock: 12 }
      ]
    },
    {
      name: "Kova Precision Ergo Mouse",
      slug: "kova-precision-ergo-mouse",
      brand: "Kova",
      category: "accessories",
      tagline: "8K DPI glass-tracking sensor with silent magnetic scroll.",
      description: "Sculpted right-hand silhouette with 70-day USB-C battery life and multi-host switching across 3 computers.",
      shortSpecs: "8000 DPI Sensor · MagSpeed Wheel · 70-Day Battery",
      badge: ProductBadge.NONE,
      featured: false,
      ratingAvg: 4.7,
      reviewCount: 204,
      images: [IMG.acc3, IMG.acc1],
      specs: { Sensor: "8000 DPI Track-on-Glass", Polling: "1000Hz", Battery: "70 days", Weight: "112g" },
      variants: [
        { sku: "KOV-EM-PGR", colorName: "Pale Grey", colorHex: "#E5E7EB", priceCents: 9900, stock: 40 },
        { sku: "KOV-EM-GRP", colorName: "Graphite", colorHex: "#27272A", priceCents: 9900, stock: 36 }
      ]
    }
  ];

  for (const item of catalog) {
    const product = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {},
      create: {
        name: item.name,
        slug: item.slug,
        brand: item.brand,
        tagline: item.tagline,
        description: item.description,
        shortSpecs: item.shortSpecs,
        badge: item.badge,
        featured: item.featured,
        ratingAvg: item.ratingAvg,
        reviewCount: item.reviewCount,
        specs: item.specs,
        images: item.images,
        categoryId: categories[item.category],
        variants: {
          create: item.variants
        }
      }
    });

    await prisma.review.upsert({
      where: { userId_productId: { userId: reviewer1.id, productId: product.id } },
      update: {},
      create: {
        rating: 5,
        title: "Exemplary build quality and industrial restraint",
        body: `The ${item.name} feels genuinely engineered rather than merely assembled. Fit, finish, and thermal efficiency exceed every expectation.`,
        userId: reviewer1.id,
        productId: product.id
      }
    });

    if (item.featured) {
      await prisma.review.upsert({
        where: { userId_productId: { userId: reviewer2.id, productId: product.id } },
        update: {},
        create: {
          rating: 5,
          title: "Daily driver since day one",
          body: "Effortless setup, tactile materials, and battery endurance that actually matches the spec sheet.",
          userId: reviewer2.id,
          productId: product.id
        }
      });
    }
  }

  console.log(`Seeded ${catalog.length} products`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
