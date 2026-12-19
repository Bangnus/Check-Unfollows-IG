export const SITE_NAME = "Check Unfollows IG";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

export const SITE_TITLE = "เช็คคนไม่ฟอลกลับ Instagram ฟรี ไม่ต้องใส่รหัสผ่าน";

export const SITE_DESCRIPTION =
  "เช็คว่าใครไม่ฟอลกลับบน Instagram ได้ฟรีทั้งมือถือและคอม อัปโหลดไฟล์ Export จาก Meta หรือใช้ Bookmarklet เห็นผลทันที ประมวลผลในเบราว์เซอร์ 100% ไม่ต้องกรอกรหัสผ่าน";

export const SITE_KEYWORDS = [
  "เช็คคนไม่ฟอลกลับ",
  "เช็คคนไม่ฟอลกลับ ig",
  "ดูคนไม่ฟอลกลับ instagram",
  "เช็คคนอันฟอล ig",
  "ใครไม่ฟอลกลับ",
  "instagram unfollowers",
  "check unfollowers instagram",
  "not following back instagram",
  "unfollow checker",
];
