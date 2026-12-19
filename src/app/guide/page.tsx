"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BOOKMARKLET_CODE, CONSOLE_SCRIPT } from "@/lib/instagram-script";

type GuideMethod = "zip" | "mobile" | "desktop" | "faq";

const GUIDE_TABS: readonly { key: GuideMethod; label: string; shortLabel: string }[] = [
  { key: "zip", label: "อัปโหลด .zip / .json", shortLabel: "ไฟล์ .zip" },
  { key: "mobile", label: "มือถือ (Bookmarklet)", shortLabel: "มือถือ" },
  { key: "desktop", label: "คอม (Console F12)", shortLabel: "คอม F12" },
  { key: "faq", label: "คำถามที่พบบ่อย", shortLabel: "FAQ" },
];

function handleTabKeyDown<T extends string>(
  e: React.KeyboardEvent<HTMLButtonElement>,
  keys: readonly T[],
  currentKey: T,
  onSelect: (key: T) => void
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

function IconArrowLeft({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  );
}

function IconExternal({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

function IconCopy({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function IconCheck({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function IconShieldLock({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l7 4v5c0 5-3.5 8.5-7 9-3.5-.5-7-4-7-9V7l7-4z" />
      <rect x="9.5" y="11" width="5" height="4" rx="1" />
      <path d="M10.5 11V9.5a1.5 1.5 0 0 1 3 0V11" />
    </svg>
  );
}

function BrandMark() {
  return (
    <span
      className="inline-flex items-center justify-center w-9 h-9 rounded-[10px] shrink-0"
      style={{ backgroundColor: "var(--ink-primary)", color: "var(--surface-sheet)" }}
      aria-hidden="true"
    >
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1.2" fill="var(--accent-rose)" stroke="none" />
      </svg>
    </span>
  );
}

function StepRow({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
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

function CodeToken({ children }: { children: React.ReactNode }) {
  return (
    <code
      className="font-mono text-xs px-1.5 py-0.5 rounded"
      style={{ backgroundColor: "var(--surface-code)", color: "var(--ink-primary)" }}
    >
      {children}
    </code>
  );
}

export default function GuidePage() {
  const [activeTab, setActiveTab] = useState<GuideMethod>("zip");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const copyText = async (text: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setNotice(`คัดลอก${label}เรียบร้อยแล้ว`);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
      setTimeout(() => setNotice(null), 2600);
    } catch {
      setNotice("เบราว์เซอร์ไม่อนุญาตให้คัดลอกอัตโนมัติ");
      setTimeout(() => setNotice(null), 2600);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Sticky Header */}
      <header
        className="sticky top-0 z-20 border-b backdrop-blur-sm"
        style={{
          backgroundColor: "var(--surface-header)",
          borderColor: "var(--line-hairline)",
        }}
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <BrandMark />
            <span
              className="font-semibold text-[15px] sm:text-base tracking-tight truncate"
              style={{ color: "var(--ink-primary)" }}
            >
              Check Unfollows IG
            </span>
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            <div
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border"
              style={{
                backgroundColor: "var(--surface-sheet)",
                borderColor: "var(--line-hairline)",
                color: "var(--ink-secondary)",
              }}
            >
              <IconShieldLock className="w-3.5 h-3.5" />
              <span style={{ color: "var(--accent-green)" }}>ในเครื่อง 100%</span>
            </div>

            <Link
              href="/"
              className="min-h-[44px] px-3.5 py-2 rounded-full border text-sm font-semibold inline-flex items-center gap-1.5 transition-colors proof-btn-ghost"
              style={{
                backgroundColor: "var(--surface-sheet)",
                borderColor: "var(--line-hairline)",
                color: "var(--ink-primary)",
              }}
            >
              <IconArrowLeft className="w-4 h-4" />
              <span>กลับหน้าเช็ค</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Live Toast */}
      <div aria-live="polite" className="sr-only">
        {notice || ""}
      </div>
      {notice && (
        <div
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full text-sm font-medium animate-proof-reveal flex items-center gap-2 whitespace-nowrap max-w-[92vw]"
          style={{
            backgroundColor: "var(--ink-primary)",
            color: "var(--surface-sheet)",
            boxShadow: "var(--shadow-toast)",
          }}
        >
          <span style={{ color: "var(--accent-green-bright)" }}>
            <IconCheck className="w-4 h-4" />
          </span>
          <span className="truncate">{notice}</span>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6 animate-proof-reveal">
        <div className="space-y-2">
          <h1
            className="text-2xl sm:text-[32px] font-bold tracking-[-0.025em] leading-tight text-balance"
            style={{ color: "var(--ink-primary)" }}
          >
            วิธีใช้งานทั้งหมด
          </h1>
          <p className="text-sm sm:text-base max-w-[65ch]" style={{ color: "var(--ink-secondary)" }}>
            เลือกวิธีที่สะดวกที่สุดสำหรับคุณ ทุกวิธีไม่ต้องกรอกรหัสผ่านให้เว็บไซต์นี้และประมวลผลในเครื่อง 100%
          </p>
        </div>

        {/* Comparison Summary Strip */}
        <section
          aria-label="เปรียบเทียบทั้ง 3 วิธี"
          className="grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          {(
            [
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
            ] as const
          ).map((item) => {
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className="text-left p-4 rounded-[14px] border transition-colors cursor-pointer space-y-2 proof-btn-ghost min-h-[44px]"
                style={{
                  backgroundColor: "var(--surface-sheet)",
                  borderColor: active ? "var(--accent-rose)" : "var(--line-hairline)",
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm" style={{ color: "var(--ink-primary)" }}>
                    {item.title}
                  </span>
                  <span
                    className="text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.tagBg, color: item.tagColor }}
                  >
                    {item.tag}
                  </span>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                  {item.detail}
                </p>
              </button>
            );
          })}
        </section>

        {/* Guide Tabs */}
        <div
          role="tablist"
          aria-label="เลือกดูคู่มือแต่ละวิธี"
          className="grid grid-cols-4 p-1 rounded-[14px] border gap-1"
          style={{
            backgroundColor: "var(--surface-subtle)",
            borderColor: "var(--line-hairline)",
          }}
        >
          {GUIDE_TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                id={`guide-tab-${tab.key}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`guide-panel-${tab.key}`}
                tabIndex={active ? 0 : -1}
                onClick={() => setActiveTab(tab.key)}
                onKeyDown={(e) =>
                  handleTabKeyDown(
                    e,
                    GUIDE_TABS.map((t) => t.key),
                    tab.key,
                    setActiveTab
                  )
                }
                className="min-h-[44px] px-1.5 sm:px-3 py-2 rounded-[10px] text-xs sm:text-sm font-semibold transition-colors cursor-pointer truncate"
                style={
                  active
                    ? {
                        backgroundColor: "var(--surface-sheet)",
                        color: "var(--ink-primary)",
                        boxShadow: "var(--shadow-active-tab)",
                      }
                    : { color: "var(--ink-secondary)" }
                }
              >
                <span className="sm:hidden">{tab.shortLabel}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Panel */}
        <section
          id={`guide-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`guide-tab-${activeTab}`}
          className="rounded-[16px] border p-5 sm:p-7 space-y-6"
          style={{
            backgroundColor: "var(--surface-sheet)",
            borderColor: "var(--line-hairline)",
          }}
        >
          {activeTab === "zip" && (
            <div className="space-y-5">
              <div className="space-y-1">
                <h2 className="text-lg font-bold" style={{ color: "var(--ink-primary)" }}>
                  วิธีที่ 1: อัปโหลดไฟล์ .zip / .json จาก Instagram
                </h2>
                <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                  ใช้ฟีเจอร์ดาวน์โหลดข้อมูลอย่างเป็นทางการของ Meta ปลอดภัยที่สุด ใช้ได้ทั้งมือถือและคอม
                </p>
              </div>

              <ol className="list-decimal pl-5 space-y-4">
                <StepRow title="เข้าไปที่หน้าดาวน์โหลดข้อมูลของ Meta">
                  เปิดหน้า{" "}
                  <a
                    href="https://accountscenter.instagram.com/info_and_permissions/dyi/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold underline inline-flex items-center gap-1"
                    style={{ color: "var(--accent-blue)" }}
                  >
                    Meta Accounts Center
                    <IconExternal className="w-3.5 h-3.5" />
                  </a>{" "}
                  (หรือในแอป IG: โปรไฟล์ → <CodeToken>≡</CodeToken> → <strong>Meta Account</strong> →{" "}
                  <strong>Your information and permissions</strong>)
                </StepRow>
                <StepRow title="กดสร้างคำขอ Export">
                  กด <strong>Export your information</strong> → <strong>Create export</strong> → เลือกบัญชี IG → เลือก{" "}
                  <strong>Export to device</strong>
                </StepRow>
                <StepRow title="เลือกเฉพาะผู้ติดตามและกำลังติดตาม">
                  ตรง <strong>Customize information</strong> ให้เอาติ๊กอันอื่นออกให้หมด แล้วติ๊กแค่{" "}
                  <strong>Followers and following</strong> จากนั้นกด Save
                </StepRow>
                <StepRow title="ตั้งค่าช่วงเวลาและรูปแบบไฟล์ (สำคัญมาก)">
                  เปลี่ยน <strong>Date range</strong> เป็น <strong>All time (ตลอดเวลา)</strong> และเปลี่ยน{" "}
                  <strong>Format</strong> จาก HTML เป็น <strong>JSON</strong> แล้วกด <strong>Start export</strong>
                </StepRow>
                <StepRow title="ดาวน์โหลดแล้วอัปโหลดเข้าเว็บ">
                  รอประมาณ 10–30 นาทีจนปุ่มเปลี่ยนเป็น <strong>Download</strong> จะได้ไฟล์{" "}
                  <CodeToken>.zip</CodeToken> นำมาเลือกอัปโหลดในหน้าหลักได้ทันทีโดยไม่ต้องแตกไฟล์
                  (หรือจะเลือกเฉพาะ <CodeToken>followers_1.json</CodeToken> กับ <CodeToken>following.json</CodeToken> ก็ได้)
                </StepRow>
              </ol>

              <div
                className="p-4 rounded-xl border text-sm space-y-1"
                style={{
                  backgroundColor: "var(--surface-rose-tint)",
                  borderColor: "var(--line-rose)",
                  color: "var(--ink-rose-strong)",
                }}
              >
                <strong>ข้อควรระวัง:</strong> หากเผลอเลือก Format เป็น HTML เว็บจะไม่สามารถอ่านรายชื่อได้ กรุณากด Export ใหม่โดยเลือก <strong>JSON</strong>
              </div>
            </div>
          )}

          {activeTab === "mobile" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <h2 className="text-lg font-bold" style={{ color: "var(--ink-primary)" }}>
                    วิธีที่ 2: เช็คทันทีบนมือถือ (Bookmarklet)
                  </h2>
                  <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                    เห็นผลใน 10–30 วินาที ไม่ต้องรอ Export และได้รูปโปรไฟล์ครบ
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void copyText(BOOKMARKLET_CODE, "bookmarklet", "โค้ด Bookmarklet")}
                  className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer proof-btn-rose shrink-0"
                  style={{
                    backgroundColor: "var(--accent-rose)",
                    color: "var(--ink-on-accent)",
                  }}
                >
                  {copiedKey === "bookmarklet" ? <IconCheck /> : <IconCopy />}
                  <span>{copiedKey === "bookmarklet" ? "คัดลอกแล้ว" : "Copy Bookmarklet"}</span>
                </button>
              </div>

              <ol className="list-decimal pl-5 space-y-4">
                <StepRow title="คัดลอกโค้ด Bookmarklet">
                  แตะปุ่ม <strong>Copy Bookmarklet</strong> ด้านบน
                </StepRow>
                <StepRow title="เซฟเป็นบุ๊กมาร์กหน้าเว็บ (ไม่ใช่โฟลเดอร์)">
                  เปิดหน้าเว็บอะไรก็ได้ 1 หน้า → กดเมนู <CodeToken>...</CodeToken> หรือปุ่มแชร์ →{" "}
                  <strong>Add to Bookmarks</strong> → กด <strong>Edit</strong> ที่แถบแจ้งเตือน → เปลี่ยน{" "}
                  <strong>Name</strong> เป็น <CodeToken>Check IG</CodeToken> → ลบช่อง <strong>URL</strong> เดิมออกให้หมดแล้ววางโค้ดที่คัดลอกไว้ → กด Save
                </StepRow>
                <StepRow title="เปิด instagram.com ในเบราว์เซอร์ (ไม่ให้เด้งเข้าแอป)">
                  บน iPhone ถ้าแตะลิงก์ตรงๆ iOS จะเด้งไปเปิดแอป IG ให้แก้โดย <strong>กดค้างที่ลิงก์แล้วเลือก Open in New Tab</strong>{" "}
                  หรือพิมพ์ <CodeToken>https://www.instagram.com/accounts/login/</CodeToken> ลงช่อง URL เองแล้วกด Go
                </StepRow>
                <StepRow title="ล็อกอินให้เรียบร้อย (ถ้าติด 2FA)">
                  หากถามหารหัสยืนยัน 6 หลักแต่ไม่มีใน Google Authenticator ให้กด <strong>Try another way</strong> → เลือก{" "}
                  <strong>Backup code</strong> แล้วไปเอาเลข 8 หลักจากแอป IG: โปรไฟล์ → <CodeToken>≡</CodeToken> →{" "}
                  <strong>Accounts Center</strong> → <strong>Password and security</strong> →{" "}
                  <strong>Two-factor authentication</strong> → <strong>Additional methods</strong> → <strong>Backup codes</strong>
                </StepRow>
                <StepRow title="รันสคริปต์ผ่านช่อง URL">
                  เมื่ออยู่ในหน้าฟีด <CodeToken>instagram.com</CodeToken> แล้ว ให้แตะช่อง URL ด้านบน → พิมพ์{" "}
                  <CodeToken>Check IG</CodeToken> → แตะเลือกบุ๊กมาร์กที่มี <strong>ไอคอนรูปโลก/ดาว</strong> (ไม่ใช่โฟลเดอร์)
                  หน้าต่างเช็คคนไม่ฟอลกลับจะเด้งขึ้นมาทันที
                </StepRow>
              </ol>
            </div>
          )}

          {activeTab === "desktop" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <h2 className="text-lg font-bold" style={{ color: "var(--ink-primary)" }}>
                    วิธีที่ 3: เช็คทันทีบนคอมพิวเตอร์ (Console F12)
                  </h2>
                  <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                    วิธีที่เร็วและง่ายที่สุดบนคอมพิวเตอร์ เห็นผลใน 10–30 วินาที พร้อมรูปโปรไฟล์
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void copyText(CONSOLE_SCRIPT, "console", "สคริปต์ Console")}
                  className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold border inline-flex items-center gap-2 transition-colors cursor-pointer proof-btn-ghost shrink-0"
                  style={{
                    borderColor: "var(--line-strong)",
                    backgroundColor: "var(--surface-sheet)",
                    color: "var(--ink-primary)",
                  }}
                >
                  {copiedKey === "console" ? (
                    <span style={{ color: "var(--accent-green)" }}>
                      <IconCheck />
                    </span>
                  ) : (
                    <IconCopy />
                  )}
                  <span>{copiedKey === "console" ? "คัดลอกแล้ว" : "Copy Script"}</span>
                </button>
              </div>

              <ol className="list-decimal pl-5 space-y-4">
                <StepRow title="สลับไปที่แท็บ instagram.com">
                  เปิดเว็บ{" "}
                  <a
                    href="https://www.instagram.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold underline inline-flex items-center gap-1"
                    style={{ color: "var(--accent-blue)" }}
                  >
                    instagram.com
                    <IconExternal className="w-3.5 h-3.5" />
                  </a>{" "}
                  ที่ล็อกอินไว้แล้ว (<strong>ห้ามรันในแท็บเว็บนี้</strong> ไม่งั้นจะขึ้นแจ้งเตือนให้ไปเปิดหน้า IG ก่อน)
                </StepRow>
                <StepRow title="เปิด DevTools Console">
                  กดปุ่ม <CodeToken>F12</CodeToken> (หรือคลิกขวา → Inspect) แล้วเลือกแท็บ <strong>Console</strong>
                </StepRow>
                <StepRow title="วางสคริปต์แล้วกด Enter">
                  วางโค้ดที่คัดลอกไว้ลงใน Console แล้วกด <strong>Enter</strong> (ถ้า Chrome เตือนเรื่องวางโค้ด ให้พิมพ์{" "}
                  <CodeToken>allow pasting</CodeToken> แล้วกด Enter ก่อน 1 ครั้ง)
                </StepRow>
                <StepRow title="ดูผลแบบเต็มในเว็บนี้ (ไม่บังคับ)">
                  เมื่อหน้าต่างผลลัพธ์เด้งขึ้นมาบนหน้า IG สามารถกดปุ่ม <strong>Copy JSON</strong> แล้วนำกลับมาวางในแท็บ{" "}
                  <strong>เช็คทันที</strong> หน้าหลักของเว็บนี้เพื่อดูสัดส่วน ค้นหา รูปโปรไฟล์ และ Export CSV ได้เลย
                </StepRow>
              </ol>
            </div>
          )}

          {activeTab === "faq" && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold" style={{ color: "var(--ink-primary)" }}>
                คำถามที่พบบ่อย
              </h2>

              <div className="space-y-3">
                {[
                  {
                    q: 'ทำไมยอด "ไม่ฟอลกลับ" เยอะ และพอกดบางบัญชีแล้วขึ้น "Sorry, this page isn\'t available."?',
                    a: "มักเกิดจากบัญชีนั้นปิดชั่วคราว/ถูกลบไปแล้ว (แต่ยังค้างอยู่ในไฟล์ following.json ของ Meta Export), บัญชีเปลี่ยน username, อีกฝ่ายบล็อกเรา, หรือเป็นเพจ/คนดังที่เราไปกดติดตามไว้ หากอยากได้รายชื่อที่สดที่สุด ณ ตอนนี้ แนะนำใช้วิธีเช็คทันที (Bookmarklet หรือ Console F12)",
                  },
                  {
                    q: "ไฟล์ recently_unfollowed_profiles.json คือคนที่เราอันฟอล หรือคนที่อันฟอลเรา?",
                    a: "คือรายชื่อคนที่ \"เรา\" เพิ่งกดเลิกติดตามเขาไปครับ Instagram ไม่ได้ให้ไฟล์รายชื่อคนที่เพิ่งอันฟอลเรามาตรงๆ หากอยากเทียบว่าใครหายไป ต้องนำไฟล์ followers_1.json ของรอบเก่ามาเทียบกับรอบใหม่ครับ",
                  },
                  {
                    q: "โหมดไหนมีรูปโปรไฟล์ให้ดู?",
                    a: "โหมดเช็คทันที (Bookmarklet / Console F12) จะดึงรูปโปรไฟล์และชื่อเต็มมาด้วย เมื่อกด Copy JSON กลับมาวางในเว็บจะเห็นรูปโปรไฟล์ครบ ส่วนโหมดอัปโหลด .zip จาก Meta จะไม่มีรูปโปรไฟล์ จึงแสดงเป็นวงกลมตัวอักษรแรกแทน",
                  },
                  {
                    q: "ปลอดภัยไหม เว็บนี้เก็บรหัสผ่านหรือเปล่า?",
                    a: "ปลอดภัยครับ เว็บนี้ไม่มีช่องกรอกรหัสผ่าน ไม่มีฐานข้อมูล และไม่มีการส่งไฟล์หรือรายชื่อของคุณไปที่เซิร์ฟเวอร์ใดๆ ทุกอย่างประมวลผลภายในเบราว์เซอร์ของคุณ 100%",
                  },
                ].map((item) => (
                  <details
                    key={item.q}
                    className="group rounded-xl border"
                    style={{
                      backgroundColor: "var(--surface-ground)",
                      borderColor: "var(--line-hairline)",
                    }}
                  >
                    <summary className="min-h-[48px] px-4 py-3 font-semibold text-sm flex items-center justify-between gap-2 cursor-pointer list-none select-none">
                      <span>{item.q}</span>
                      <span
                        className="text-base leading-none transition-transform group-open:rotate-45 shrink-0"
                        style={{ color: "var(--ink-secondary)" }}
                        aria-hidden="true"
                      >
                        +
                      </span>
                    </summary>
                    <div
                      className="px-4 pb-4 pt-2 text-sm leading-relaxed border-t"
                      style={{
                        borderColor: "var(--line-hairline)",
                        color: "var(--ink-secondary)",
                      }}
                    >
                      {item.a}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Bottom CTA */}
        <div className="flex justify-center pt-2">
          <Link
            href="/"
            className="min-h-[48px] px-6 py-3 rounded-full text-sm font-semibold inline-flex items-center gap-2 transition-colors proof-btn-rose"
            style={{
              backgroundColor: "var(--accent-rose)",
              color: "var(--ink-on-accent)",
            }}
          >
            <span>ไปหน้าเช็คคนไม่ฟอลกลับ</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
