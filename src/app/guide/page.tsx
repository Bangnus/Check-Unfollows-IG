"use client";

import React, { useState } from "react";
import Link from "next/link";
import { GuideHeader } from "@/components/guide/GuideHeader";
import {
  GUIDE_CARDS,
  GUIDE_TABS,
  GuideMethod,
  handleGuideTabKeyDown,
} from "@/components/guide/GuidePrimitives";
import { GuideZipPanel } from "@/components/guide/GuideZipPanel";
import { GuideMobilePanel } from "@/components/guide/GuideMobilePanel";
import { GuideDesktopPanel } from "@/components/guide/GuideDesktopPanel";
import { GuideFaqPanel } from "@/components/guide/GuideFaqPanel";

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
      <GuideHeader notice={notice} />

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

        <section aria-label="เปรียบเทียบทั้ง 3 วิธี" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {GUIDE_CARDS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setActiveTab(item.key)}
              className="text-left p-4 rounded-[14px] border transition-colors cursor-pointer space-y-2 proof-btn-ghost min-h-[44px]"
              style={{
                backgroundColor: "var(--surface-sheet)",
                borderColor: activeTab === item.key ? "var(--accent-rose)" : "var(--line-hairline)",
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
          ))}
        </section>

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
                  handleGuideTabKeyDown(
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
          {activeTab === "zip" && <GuideZipPanel />}
          {activeTab === "mobile" && <GuideMobilePanel copiedKey={copiedKey} onCopy={copyText} />}
          {activeTab === "desktop" && <GuideDesktopPanel copiedKey={copiedKey} onCopy={copyText} />}
          {activeTab === "faq" && <GuideFaqPanel />}
        </section>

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
