import React from "react";

export type GuideMethod = "zip" | "mobile" | "desktop" | "faq";

export const GUIDE_TABS: readonly { key: GuideMethod; label: string; shortLabel: string }[] = [
  { key: "zip", label: "อัปโหลด .zip / .json", shortLabel: "ไฟล์ .zip" },
  { key: "mobile", label: "มือถือ (Bookmarklet)", shortLabel: "มือถือ" },
  { key: "desktop", label: "คอม (Console F12)", shortLabel: "คอม F12" },
  { key: "faq", label: "คำถามที่พบบ่อย", shortLabel: "FAQ" },
];

export const GUIDE_CARDS = [
  {
    key: "zip" as const,
    title: "ไฟล์ .zip / .json",
    detail: "ปลอดภัยที่สุด ไม่ต้องล็อกอินในเบราว์เซอร์ (รอไฟล์ ~10–30 นาที)",
    tag: "แนะนำ",
    tagBg: "var(--surface-green-tint)",
    tagColor: "var(--accent-green)",
  },
  {
    key: "mobile" as const,
    title: "มือถือ (Bookmarklet)",
    detail: "เห็นผลทันที มีรูปโปรไฟล์ ใช้ได้บน Chrome / Safari",
    tag: "เร็วสุดบนมือถือ",
    tagBg: "var(--surface-rose-tint)",
    tagColor: "var(--accent-rose)",
  },
  {
    key: "desktop" as const,
    title: "คอม (Console F12)",
    detail: "เห็นผลทันที มีรูปโปรไฟล์ วางโค้ดครั้งเดียวจบ",
    tag: "เร็วสุดบนคอม",
    tagBg: "var(--surface-blue-tint)",
    tagColor: "var(--accent-blue)",
  },
] as const;

export function handleGuideTabKeyDown(
  e: React.KeyboardEvent<HTMLButtonElement>,
  keys: readonly GuideMethod[],
  currentKey: GuideMethod,
  onSelect: (key: GuideMethod) => void
) {
  const index = keys.indexOf(currentKey);
  if (index === -1) return;

  let nextIndex: number | null = null;
  if (e.key === "ArrowRight") nextIndex = (index + 1) % keys.length;
  else if (e.key === "ArrowLeft") nextIndex = (index - 1 + keys.length) % keys.length;
  else if (e.key === "Home") nextIndex = 0;
  else if (e.key === "End") nextIndex = keys.length - 1;

  if (nextIndex !== null) {
    e.preventDefault();
    const nextKey = keys[nextIndex];
    onSelect(nextKey);
    document.getElementById(`guide-tab-${nextKey}`)?.focus();
  }
}

export function StepRow({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <li className="space-y-1">
      <div className="font-semibold text-sm sm:text-[15px]" style={{ color: "var(--ink-primary)" }}>
        {title}
      </div>
      <div className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
        {children}
      </div>
    </li>
  );
}

export function CodeToken({ children }: { children: React.ReactNode }) {
  return (
    <code
      className="font-mono text-xs px-1.5 py-0.5 rounded"
      style={{ backgroundColor: "var(--surface-code)", color: "var(--ink-primary)" }}
    >
      {children}
    </code>
  );
}
