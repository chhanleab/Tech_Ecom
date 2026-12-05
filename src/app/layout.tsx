import type { Metadata } from "next";
import { Manrope, Sora } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import { BRAND } from "@/config/brand";
import { FloatingNavbar } from "@/components/layout/FloatingNavbar";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { CompareBar } from "@/components/layout/CompareBar";
import { Footer } from "@/components/layout/Footer";
import { CartToast } from "@/components/ui/Toast";
import { Providers } from "@/components/layout/Providers";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-display",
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
    <html lang="en" suppressHydrationWarning className={`${manrope.variable} ${sora.variable}`}>
      <body className="min-h-screen flex flex-col text-ink">
        <div className="aurora" aria-hidden="true">
          <span className="aurora-1 animate-aurora-a" />
          <span className="aurora-2 animate-aurora-b" />
          <span className="aurora-3 animate-aurora-c" />
        </div>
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
