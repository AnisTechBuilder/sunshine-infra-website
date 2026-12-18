import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import { PAGE_SEO, SITE_META } from "@content/site-content";
import { getSiteBaseUrl } from "@/lib/site-url";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BackToTopButton } from "@/components/back-to-top-button";
import { FloatingWhatsappButton } from "@/components/floating-whatsapp-button";
import { PublicOnlyChrome } from "@/components/public-chrome";
import { StructuredData } from "@/components/structured-data";
import { DevPlaceholderBanner } from "@/components/dev-placeholder-banner";
import "./globals.css";

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-inter",
  display: "swap",
});

const siteBaseUrl = getSiteBaseUrl();
const absoluteOgImage = `${siteBaseUrl}${PAGE_SEO.ogImagePlaceholder}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteBaseUrl),
  title: {
    default: PAGE_SEO.home.title,
    template: `%s | ${SITE_META.brandName}`,
  },
  description: PAGE_SEO.home.description,
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: PAGE_SEO.home.title,
    description: PAGE_SEO.home.description,
    type: "website",
    siteName: SITE_META.fullBrandTitle,
    images: [
      {
        url: absoluteOgImage,
        width: 1200,
        height: 630,
        alt: PAGE_SEO.ogImageAlt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_SEO.home.title,
    description: PAGE_SEO.home.description,
    images: [
      {
        url: absoluteOgImage,
        alt: PAGE_SEO.ogImageAlt,
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfairDisplay.variable} ${inter.variable}`}
    >
      <body className="bg-warm-ivory text-on-surface font-body antialiased selection:bg-champagne-gold selection:text-on-accent min-h-screen flex flex-col">
        <StructuredData />
        <SiteHeader />
        <div className="flex-1 flex flex-col">{children}</div>
        <PublicOnlyChrome>
          <SiteFooter />
          <BackToTopButton />
          <FloatingWhatsappButton />
        </PublicOnlyChrome>
        <DevPlaceholderBanner />
      </body>
    </html>
  );
}
