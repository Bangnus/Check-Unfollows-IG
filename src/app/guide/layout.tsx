import type { Metadata } from "next";
import { GUIDE_FAQ, GUIDE_ZIP_STEPS } from "@/lib/guide-content";
import { JsonLd } from "@/lib/json-ld";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const GUIDE_TITLE = "วิธีเช็คคนไม่ฟอลกลับ IG ทุกแบบ (มือถือ / คอม / ไฟล์ .zip)";
const GUIDE_DESCRIPTION =
  "คู่มือเช็คคนไม่ฟอลกลับบน Instagram ครบทุกวิธี: ขอไฟล์ Export JSON จาก Meta, ใช้ Bookmarklet บน iPhone/Android, รันสคริปต์ Console F12 บนคอม พร้อมวิธีแก้ 2FA และคำถามที่พบบ่อย";

export const metadata: Metadata = {
  title: GUIDE_TITLE,
  description: GUIDE_DESCRIPTION,
  alternates: { canonical: "/guide" },
  openGraph: {
    type: "article",
    locale: "th_TH",
    url: "/guide",
    siteName: SITE_NAME,
    title: GUIDE_TITLE,
    description: GUIDE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: GUIDE_TITLE,
    description: GUIDE_DESCRIPTION,
  },
};

const guideJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/guide#faq`,
      inLanguage: "th-TH",
      mainEntity: GUIDE_FAQ.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
    {
      "@type": "HowTo",
      "@id": `${SITE_URL}/guide#zip`,
      name: "วิธีขอไฟล์ Followers and following (JSON) จาก Instagram เพื่อเช็คคนไม่ฟอลกลับ",
      inLanguage: "th-TH",
      totalTime: "PT30M",
      step: GUIDE_ZIP_STEPS.map((s, i) => ({
        "@type": "HowToStep",
        position: i + 1,
        name: s.name,
        text: s.text,
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "วิธีใช้งาน", item: `${SITE_URL}/guide` },
      ],
    },
  ],
};

export default function GuideLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={guideJsonLd} />
      {children}
    </>
  );
}
