import type { Metadata } from "next";
import { DM_Sans, Instrument_Serif } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import { BRAND } from "@/config/brand";
import { FloatingNavbar } from "@/components/layout/FloatingNavbar";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { CompareBar } from "@/components/layout/CompareBar";
import { Footer } from "@/components/layout/Footer";
import { CartToast } from "@/components/ui/Toast";
import { Providers } from "@/components/layout/Providers";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

const instrumentSerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap"
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  icons: { icon: { url: "/thynet-logo.png", type: "image/png", sizes: "128x128" } },
  metadataBase: new URL(BRAND.url),
  title: {
    default: `${BRAND.name} — Precision Consumer Hardware`,
    template: `%s | ${BRAND.name}`
  },
  description: BRAND.tagline,
  openGraph: {
    type: "website",
    siteName: BRAND.name,
    title: `${BRAND.name} — Precision Consumer Hardware`,
    description: BRAND.tagline
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${dmSans.variable} ${instrumentSerif.variable}`}>
      <body className="min-h-screen flex flex-col bg-bg text-ink">
        <Providers>
          <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
            <FloatingNavbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <CartDrawer />
            <CompareBar />
            <CartToast />
          </ThemeProvider>
        </Providers>
      </body>
    </html>
  );
}
