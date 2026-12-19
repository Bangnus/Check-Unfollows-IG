export const GUIDE_FAQ: readonly { q: string; a: string }[] = [
  {
    q: 'ทำไมยอด "ไม่ฟอลกลับ" เยอะ และพอกดบางบัญชีแล้วขึ้น "Sorry, this page isn\'t available."?',
    a: "มักเกิดจากบัญชีนั้นปิดชั่วคราว/ถูกลบไปแล้ว (แต่ยังค้างอยู่ในไฟล์ following.json ของ Meta Export), บัญชีเปลี่ยน username, อีกฝ่ายบล็อกเรา, หรือเป็นเพจ/คนดังที่เราไปกดติดตามไว้ หากอยากได้รายชื่อที่สดที่สุด ณ ตอนนี้ แนะนำใช้วิธีเช็คทันที (Bookmarklet หรือ Console F12)",
  },
  {
    q: "ไฟล์ recently_unfollowed_profiles.json คือคนที่เราอันฟอล หรือคนที่อันฟอลเรา?",
    a: 'คือรายชื่อคนที่ "เรา" เพิ่งกดเลิกติดตามเขาไปครับ Instagram ไม่ได้ให้ไฟล์รายชื่อคนที่เพิ่งอันฟอลเรามาตรงๆ หากอยากเทียบว่าใครหายไป ต้องนำไฟล์ followers_1.json ของรอบเก่ามาเทียบกับรอบใหม่ครับ',
  },
  {
    q: "โหมดไหนมีรูปโปรไฟล์ให้ดู?",
    a: "โหมดเช็คทันที (Bookmarklet / Console F12) จะดึงรูปโปรไฟล์และชื่อเต็มมาด้วย เมื่อกด Copy JSON กลับมาวางในเว็บจะเห็นรูปโปรไฟล์ครบ ส่วนโหมดอัปโหลด .zip จาก Meta จะไม่มีรูปโปรไฟล์ จึงแสดงเป็นวงกลมตัวอักษรแรกแทน",
  },
  {
    q: "ปลอดภัยไหม เว็บนี้เก็บรหัสผ่านหรือเปล่า?",
    a: "ปลอดภัยครับ เว็บนี้ไม่มีช่องกรอกรหัสผ่าน ไม่มีฐานข้อมูล และไม่มีการส่งไฟล์หรือรายชื่อของคุณไปที่เซิร์ฟเวอร์ใดๆ ทุกอย่างประมวลผลภายในเบราว์เซอร์ของคุณ 100%",
  },
];

export const GUIDE_ZIP_STEPS: readonly { name: string; text: string }[] = [
  {
    name: "เข้าไปที่หน้าดาวน์โหลดข้อมูลของ Meta",
    text: "เปิด Meta Accounts Center (accountscenter.instagram.com/info_and_permissions/dyi/) หรือในแอป IG ไปที่ โปรไฟล์ → ≡ → Meta Account → Your information and permissions",
  },
  {
    name: "กดสร้างคำขอ Export",
    text: "กด Export your information → Create export → เลือกบัญชี IG → Export to device",
  },
  {
    name: "เลือกเฉพาะผู้ติดตามและกำลังติดตาม",
    text: "ตรง Customize information ให้ติ๊กแค่ Followers and following แล้วกด Save",
  },
  {
    name: "ตั้งค่าช่วงเวลาและรูปแบบไฟล์",
    text: "เปลี่ยน Date range เป็น All time และ Format เป็น JSON แล้วกด Start export",
  },
  {
    name: "ดาวน์โหลดแล้วอัปโหลดเข้าเว็บ",
    text: "รอจนมีปุ่ม Download แล้วนำไฟล์ .zip มาอัปโหลดในหน้าหลักของ Check Unfollows IG ได้ทันทีโดยไม่ต้องแตกไฟล์",
  },
];
