export const BRAND = {
  name: "ThyNet",
  tagline: "Explore smartphones and compare specifications across brands.",
  domain: "volta.tech",
  url: process.env.NEXT_PUBLIC_APP_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  supportEmail: "concierge@volta.tech",
  freeShippingThresholdCents: 15000,
  standardShippingCents: 1500,
  expressShippingCents: 3500,
  currency: "USD",
  socials: {
    instagram: "https://instagram.com",
    twitter: "https://x.com",
    youtube: "https://youtube.com"
  }
} as const;
