import type { Metadata, Viewport } from "next";
import { JsonLd } from "@/lib/json-ld";
import {
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — ${SITE_TITLE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  applicationName: SITE_NAME,
  category: "utilities",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "th_TH",
    url: "/",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — ${SITE_TITLE}`,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TITLE}`,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF8F5" },
    { media: "(prefers-color-scheme: dark)", color: "#121210" },
  ],
};

const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      alternateName: "เช็คคนไม่ฟอลกลับ IG",
      inLanguage: "th-TH",
      description: SITE_DESCRIPTION,
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#app`,
      name: SITE_NAME,
      url: SITE_URL,
      image: `${SITE_URL}/opengraph-image`,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web browser (iOS, Android, Windows, macOS)",
      inLanguage: "th-TH",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "THB" },
      description: SITE_DESCRIPTION,
      featureList: [
        "อัปโหลดไฟล์ Export (.zip / .json) จาก Meta Accounts Center",
        "เช็คทันทีผ่าน Bookmarklet บนมือถือ หรือ Console บนคอม",
        "แยกรายชื่อ ไม่ฟอลกลับ / ฟอลกันและกัน / เขาฟอลเราฝ่ายเดียว",
        "ค้นหารายชื่อและ Export CSV",
        "ประมวลผลในเบราว์เซอร์ 100% ไม่ต้องกรอกรหัสผ่าน",
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Anuphan:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <JsonLd data={siteJsonLd} />
      </head>
      <body>{children}</body>
    </html>
  );
}
