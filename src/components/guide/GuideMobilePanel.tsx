import React from "react";
import { BOOKMARKLET_CODE } from "@/lib/instagram-script";
import { IconCheck, IconCopy } from "@/components/icons";
import { CodeToken, StepRow } from "@/components/guide/GuidePrimitives";

interface GuideMobilePanelProps {
  copiedKey: string | null;
  onCopy: (text: string, key: string, label: string) => void;
}

export function GuideMobilePanel({ copiedKey, onCopy }: GuideMobilePanelProps) {
  return (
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
          onClick={() => onCopy(BOOKMARKLET_CODE, "bookmarklet", "โค้ด Bookmarklet")}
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
  );
}
