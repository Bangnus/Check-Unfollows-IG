import React from "react";
import { CONSOLE_SCRIPT } from "@/lib/instagram-script";
import { IconCheck, IconCopy, IconExternal } from "@/components/icons";
import { CodeToken, StepRow } from "@/components/guide/GuidePrimitives";

interface GuideDesktopPanelProps {
  copiedKey: string | null;
  onCopy: (text: string, key: string, label: string) => void;
}

export function GuideDesktopPanel({ copiedKey, onCopy }: GuideDesktopPanelProps) {
  return (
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
          onClick={() => onCopy(CONSOLE_SCRIPT, "console", "สคริปต์ Console")}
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
          วางโค้ดที่คัดลอกไว้ลงใน Console แล้วกด <strong>Enter</strong> (ถ้า Chrome เตือนเรื่องวางโค้ด
          ให้<strong>เปลี่ยนภาษาคีย์บอร์ดเป็นอังกฤษ (EN)</strong> แล้วพิมพ์{" "}
          <CodeToken>allow pasting</CodeToken> กด Enter ก่อน 1 ครั้ง จากนั้นค่อยวางโค้ด{" "}
          <CodeToken>Ctrl + V</CodeToken> แล้วกด Enter)
        </StepRow>
        <StepRow title="ดูผลแบบเต็มในเว็บนี้ (ไม่บังคับ)">
          เมื่อหน้าต่างผลลัพธ์เด้งขึ้นมาบนหน้า IG สามารถกดปุ่ม <strong>Copy JSON</strong> แล้วนำกลับมาวางในแท็บ{" "}
          <strong>เช็คทันที</strong> หน้าหลักของเว็บนี้เพื่อดูสัดส่วน ค้นหา รูปโปรไฟล์ และ Export CSV ได้เลย
        </StepRow>
      </ol>
    </div>
  );
}
