import React from "react";
import { IconExternal } from "@/components/icons";
import { CodeToken, StepRow } from "@/components/guide/GuidePrimitives";

export function GuideZipPanel() {
  return (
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
  );
}
