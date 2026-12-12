import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { ConsentAndAnalytics } from "@/components/layout/consent";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { SearchProvider } from "@/components/search/search-context";
import { siteConfig } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "Combien Vraiment ? Simulateurs gratuits pour vos finances",
    template: "%s | Combien Vraiment ?",
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    siteName: siteConfig.name,
    url: "/",
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false, email: false, address: false },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1220" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" suppressHydrationWarning className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="min-h-dvh font-sans antialiased">
        <ThemeProvider>
          <SearchProvider>
            <Header />
            <main id="contenu" className="min-h-[60vh]">
              {children}
            </main>
            <Footer />
            <ConsentAndAnalytics />
          </SearchProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
