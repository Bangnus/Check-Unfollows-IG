import React from "react";
import Link from "next/link";
import { BrandMark, IconArrowLeft, IconCheck, IconShieldLock } from "@/components/icons";

export function GuideHeader({ notice }: { notice: string | null }) {
  return (
    <>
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
    </>
  );
}
