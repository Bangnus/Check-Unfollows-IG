import { Page } from "puppeteer";
import { NextRequest, NextResponse } from "next/server";
import { getPageInstance } from "@/app/browser-instance";

export const maxDuration = 600;
export const dynamic = "force-dynamic";

interface InstagramUser {
  username: string;
  fullName: string;
  profilePic: string | null;
  profileLink: string | null;
}

// --- Helper Functions ---

async function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function simulateMouseMovement(page: Page) {
  try {
    const mouseMoveDuration = Math.floor(Math.random() * 1500) + 1000;
    const x = Math.floor(Math.random() * 1280);
    const y = Math.floor(Math.random() * 800);
    await page.mouse.move(x, y, { steps: Math.floor(Math.random() * 3) + 3 });
    await page.mouse.move(x, y, { steps: Math.floor(Math.random() * 3) + 3 });
    await delay(mouseMoveDuration);
  } catch (e) {
    /* ignore */
  }
}

// --- Login Logic (Optimized for Render) ---

async function loginInstagram(
  page: Page,
  username: string,
  password: string
): Promise<{ success: boolean; reason?: string }> {
  try {
    // 🛠️ IMPORTANT: บังคับ Viewport เป็น Desktop
    await page.setViewport({ width: 1920, height: 1080 });

    // 1. 🚶‍♂️ เดินเข้าหน้าแรกก่อน (เนียนกว่า)
    console.log("🌍 Going to Instagram Homepage...");
    await page.goto("https://www.instagram.com/", {
      waitUntil: "networkidle2",
      timeout: 60000,
    });

    // รอสักพักให้เหมือนคนพึ่งเปิดเว็บ
    await delay(3000 + Math.random() * 2000);

    // 2. 🔍 มองหาปุ่ม Login
    const loginLinkSelector = 'a[href="/accounts/login/"]';
    const loginLink = await page.$(loginLinkSelector);

    if (loginLink) {
      console.log("🖱️ Found Login link, clicking...");
      await loginLink.click();
    } else {
      // ถ้าไม่เจอปุ่ม ให้พิมพ์ URL ไปเอง (แต่อย่างน้อยก็ได้ Cookies จากหน้าแรกมาแล้ว)
      console.log("🌍 Navigating to Login page...");
      await page.goto("https://www.instagram.com/accounts/login/", {
        waitUntil: "networkidle2",
      });
    }

    if (page.isClosed()) throw new Error("Page closed unexpectedly");
    await simulateMouseMovement(page);

    // 🍪 Handle Cookies
    try {
      const cookieBtnHandle = await page.evaluateHandle(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        return buttons.find(b => {
          const txt = b.innerText.toLowerCase();
          return txt.includes('allow all cookies') || txt.includes('accept') || txt.includes('allow') || txt.includes('agree') || txt.includes('ยอมรับ');
        });
      });
      
      if (cookieBtnHandle && await cookieBtnHandle.asElement()) {
        console.log("🍪 Found cookie button, clicking...");
        await (cookieBtnHandle as any).click();
        await delay(2000);
      }
    } catch (e) {}

    console.log("⌨️ Typing username...");

    // ✅ Loop หา Input หลายๆ แบบ (แก้ปัญหาหาช่องไม่เจอ)
    const usernameSelectors = [
      'input[name="username"]',
      'input[name="email"]', // New selector from user
      'input[autocomplete="username webauthn"]', // New selector from user
      'input[aria-label="Phone number, username, or email"]',
      'input[aria-label="หมายเลขโทรศัพท์ ชื่อผู้ใช้ หรืออีเมล"]', // ภาษาไทย
      'input[type="text"]',
      'input[type="email"]',
      "#loginForm input",
    ];

    let foundInput = false;
    for (const selector of usernameSelectors) {
      try {
        const input = await page.waitForSelector(selector, {
          timeout: 2000,
          visible: true,
        });
        if (input) {
          console.log(`✅ Found username input: ${selector}`);
          await input.focus();
          await input.type(username, { delay: 100 });
          foundInput = true;
          break;
        }
      } catch {
        continue;
      }
    }

    if (!foundInput) {
      const title = await page.title();
      throw new Error(
        `Could not find ANY username input field. Page Title: ${title}`
      );
    }

    console.log("⌨️ Typing password...");
    // ✅ Loop หา Password Input
    const passwordSelectors = [
      'input[name="password"]',
      'input[name="pass"]', // New selector from user
      'input[type="password"]',
    ];

    let foundPassword = false;
    for (const selector of passwordSelectors) {
      try {
        const input = await page.waitForSelector(selector, {
          timeout: 2000,
          visible: true,
        });
        if (input) {
          console.log(`✅ Found password input: ${selector}`);
          await input.focus();
          await input.type(password, { delay: 100 });
          foundPassword = true;
          break;
        }
      } catch {
        continue;
      }
    }

    if (!foundPassword) {
      throw new Error("Could not find password input field.");
    }

    await simulateMouseMovement(page);

    // 🔥 บันไดขั้นที่ 0.5: ลองกด Enter ทันทีหลังจากพิมพ์รหัสผ่าน (วิธีนี้มักจะได้ผลที่สุด)
    console.log("⌨️ Pressing Enter on password field...");
    await page.keyboard.press('Enter');
    await delay(2000);

    // ตรวจสอบเบื้องต้นว่าไปหน้าถัดไปหรือยัง ถ้าไปแล้วข้ามการคลิกปุ่ม
    const isStillOnLoginPage = await page.evaluate(() => {
      const inputs = document.querySelectorAll('input[name="password"], input[name="pass"]');
      return inputs.length > 0;
    });

    if (isStillOnLoginPage) {
      console.log("🖱️ Still on login page, trying to click submit button...");
      // ✅ Loop หาปุ่ม Submit ให้ครอบคลุมที่สุด
      const submitSelectors = [
        'button[type="submit"]',
        'div[role="button"]',
        'div[role="none"]',
        'button',
        'a[role="button"]',
      ];

      let foundSubmit = false;
      for (const selector of submitSelectors) {
        try {
          const btn = await page.evaluateHandle((sel) => {
            // ค้นหาโดยเนื้อหาข้อความ (ครอบคลุมทั้ง Thai และ English)
            const findByText = (text: string) => {
              const allElements = document.querySelectorAll('*');
              return Array.from(allElements).find(el => {
                const isCorrectTag = ['DIV', 'BUTTON', 'SPAN', 'A'].includes(el.tagName);
                return isCorrectTag && el.textContent?.trim() === text;
              });
            };

            const targetTexts = ['เข้าสู่ระบบ', 'Log In', 'Log in', 'Login'];
            for (const text of targetTexts) {
              const el = findByText(text);
              if (el) {
                // เดินย้อนกลับขึ้นไปหา element ที่น่าจะเป็นปุ่มจริงๆ (เช่น มี role button หรือเป็นปุ่ม)
                return el.closest('button') || el.closest('div[role="button"]') || el.closest('a[role="button"]') || el;
              }
            }

            // ถ้าหาจากข้อความไม่เจอ ให้ลองหาจาก selector มาตรฐาน
            const el = document.querySelector(sel);
            if (el && (el.getAttribute('type') === 'submit' || el.getAttribute('role') === 'button')) {
              return el;
            }
            
            return null;
          }, selector);

          if (btn) {
            const isVisible = await page.evaluate(el => {
              if (!el) return false;
              const style = window.getComputedStyle(el);
              const rect = el.getBoundingClientRect();
              return style && style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0' && rect.width > 0 && rect.height > 0;
            }, btn);

            if (isVisible) {
              console.log(`✅ Found submit button: ${selector}`);
              // @ts-ignore
              await page.evaluate((el: any) => {
                el.focus();
                el.click();
              }, btn);
              foundSubmit = true;
              break;
            }
          }
        } catch (err) {
          console.warn(`⚠️ Error finding button with ${selector}:`, err);
          continue;
        }
      }

      if (!foundSubmit) {
        console.log("⌨️ Reached limit, pressing Enter as final fallback...");
        await page.keyboard.press('Enter');
      }
    }

    console.log("⏳ Waiting for navigation or home elements...");
    
    // 🔥 บันไดขั้นที่ 1: รอการเปลี่ยนแปลง URL หรือ Element สำคัญ
    try {
      await Promise.race([
        page.waitForNavigation({ waitUntil: "networkidle2", timeout: 30000 }),
        page.waitForSelector('svg[aria-label="Home"], svg[aria-label="Direct"], section main', { timeout: 30000 })
      ]);
    } catch (e) {
      console.log("⚠️ Initial wait timed out, checking current state...");
    }

    // 🔥 บันไดขั้นที่ 2: จัดการหน้า "Save Your Login Info?" (ถ้ามี)
    try {
      const saveInfoBtnHandle = await page.evaluateHandle(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        return buttons.find(b => {
          const txt = b.innerText.toLowerCase();
          return txt.includes('save info') || txt.includes('บันทึกข้อมูล');
        });
      });
      
      if (saveInfoBtnHandle && await saveInfoBtnHandle.asElement()) {
        console.log("💾 Found 'Save Login Info' prompt, clicking...");
        await (saveInfoBtnHandle as any).click();
        await delay(3000);
      } else {
        const notNowBtnHandle = await page.evaluateHandle(() => {
          const buttons = Array.from(document.querySelectorAll('button'));
          return buttons.find(b => {
            const txt = b.innerText.toLowerCase();
            return txt.includes('not now') || txt.includes('ภายหลัง');
          });
        });
        if (notNowBtnHandle && await notNowBtnHandle.asElement()) {
          console.log("💾 Clicking 'Not Now' on Save Info prompt...");
          await (notNowBtnHandle as any).click();
          await delay(2000);
        }
      }
    } catch (e) {}

    // 🔥 บันไดขั้นที่ 3: จัดการหน้า "Turn on Notifications?" (ถ้ามี)
    try {
      const notNowNotifHandle = await page.evaluateHandle(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        return buttons.find(b => b.innerText.toLowerCase().includes('not now') || b.innerText.includes('ภายหลัง'));
      });
      if (notNowNotifHandle && await notNowNotifHandle.asElement()) {
        console.log("🔔 Clicking 'Not Now' on Notifications prompt...");
        await (notNowNotifHandle as any).click();
        await delay(2000);
      }
    } catch (e) {}

    const pageContent = await page.content();
    if (pageContent.includes("Sorry, your password was incorrect")) {
      return { success: false, reason: "Incorrect password" };
    }
    if (pageContent.includes("Suspicious login attempt")) {
      return { success: false, reason: "Suspicious login attempt blocked" };
    }
    if (pageContent.includes("Help us confirm it's you")) {
      return { success: false, reason: "Security Challenge Required" };
    }

    // Verify Login
    const loginVerifySelectors = [
      'svg[aria-label="Home"]',
      'svg[aria-label="Direct"]',
      'svg[aria-label="Explore"]',
      'img[data-testid="user-avatar"]',
      'a[href="/explore/"]',
    ];

    let loginVerified = false;
    for (const selector of loginVerifySelectors) {
      try {
        await page.waitForSelector(selector, { timeout: 5000 });
        console.log(`✅ Login verified with: ${selector}`);
        loginVerified = true;
        break;
      } catch {
        continue;
      }
    }

    if (loginVerified) {
      return { success: true };
    } else {
      return {
        success: false,
        reason: "Login verification failed (Key elements not found)",
      };
    }
  } catch (error: any) {
    console.error("🚨 Login error:", error);
    return { success: false, reason: `Login Error: ${error.message}` };
  }
}

// --- Scraping Logic ---

async function scrapeUsersFromDialog(
  page: Page,
  startTime: number
): Promise<InstagramUser[]> {
  const collectedUsers: InstagramUser[] = [];
  const collectedUsernames = new Set<string>();
  let previousUsersCount = 0;
  let attempts = 0;
  let attemptNoNewUsers = 0;
  const maxAttempts = 300;

  // Render รันได้นาน ให้ 10 นาที
  const TIME_LIMIT = process.env.NODE_ENV === "production" ? 600000 : 300000;

  // Target dialog by multiple methods
  const dialogSelectors = [
    'div[role="dialog"]',
    'div[aria-label="Followers"]',
    'div[aria-label="Following"]',
    'div[aria-label="ผู้ติดตาม"]',
    'div[aria-label="กำลังติดตาม"]',
    'section[role="dialog"]',
  ];

  let foundDialog = false;
  for (const sel of dialogSelectors) {
    try {
      await page.waitForSelector(sel, { timeout: 5000 });
      console.log(`✅ Found dialog: ${sel}`);
      foundDialog = true;
      break;
    } catch { continue; }
  }

  if (!foundDialog) {
    console.error("❌ Dialog not found!");
    return [];
  }

  // Mark scrollable area
  await page.evaluate(() => {
    // Try to find the most likely scrollable container inside the dialog
    const containers = Array.from(document.querySelectorAll('div[role="dialog"], div[aria-label="Followers"], div[aria-label="Following"], div[aria-label="ผู้ติดตาม"], div[aria-label="กำลังติดตาม"]'));
    
    for (const dialog of containers) {
      if (!dialog) continue;
      
      const scrollable = Array.from(dialog.querySelectorAll("div")).find(
        (el) => {
          const style = window.getComputedStyle(el);
          return style.overflowY === "auto" || style.overflowY === "scroll";
        }
      );
      
      if (scrollable) {
        scrollable.classList.add("custom-scroll-target");
        return;
      }
    }
    
    // Fallback: search for any div with height style that's likely the list container
    const lists = document.querySelectorAll('div[style*="height"]');
    for (const list of Array.from(lists)) {
      if (list.scrollHeight > 500) {
        list.parentElement?.classList.add("custom-scroll-target");
        return;
      }
    }
  });

  while (attempts < maxAttempts) {
    if (Date.now() - startTime > TIME_LIMIT) {
      console.warn(`⏳ Time limit reached!`);
      break;
    }

    attempts++;
    console.log(
      `🔄 Attempt: ${attempts}, Users collected: ${collectedUsers.length}`
    );

    // Dynamic Wait for links
    await delay(300 + Math.random() * 300);

    // Extract Users
    const users = await page.evaluate((existingUsernames) => {
      const newUsers: InstagramUser[] = [];
      const foundUsernames = new Set(existingUsernames);
      
      // Selectors for user links in the dialog
      const linkSelectors = [
        'div[role="dialog"] a[role="link"]',
        'div[role="dialog"] a[href]',
        'span[role="link"] a',
        'a.x1i10hfl', // Common IG class for links
      ];

      for (const sel of linkSelectors) {
        const links = document.querySelectorAll(sel);
        links.forEach((link) => {
          const href = link.getAttribute("href");
          if (!href) return;
          
          // Instagram usernames are usually /username/
          // We need to filter out common internal links
          const parts = href.split('/').filter(p => p !== "");
          if (parts.length !== 1) return;
          
          const username = parts[0];
          const ignored = ["explore", "reels", "direct", "accounts", "legal", "about"];
          if (!username || ignored.includes(username)) return;

          if (!foundUsernames.has(username)) {
            foundUsernames.add(username);
            newUsers.push({
              username: username,
              fullName: "",
              profilePic: null,
              profileLink: `https://www.instagram.com/${username}`,
            });
          }
        });
        if (newUsers.length > 0) break; // If one selector works, stick with it for this cycle
      }
      return newUsers;
    }, Array.from(collectedUsernames));

    for (const user of users) {
      if (!collectedUsernames.has(user.username)) {
        collectedUsernames.add(user.username);
        collectedUsers.push(user);
      }
    }

    await delay(100);

    // Scroll Logic
    const scrollSuccess = await page.evaluate(async () => {
      let scrollContainer = document.querySelector(
        ".custom-scroll-target"
      ) as HTMLElement;
      
      if (!scrollContainer) {
        const dialogs = document.querySelectorAll('div[role="dialog"], div[aria-label="Followers"], div[aria-label="Following"]');
        for (const dialog of Array.from(dialogs)) {
          const divs = Array.from(dialog.querySelectorAll("div"));
          const currentScroll = divs.reduce(
            (max, cur) => (cur.scrollHeight > max.scrollHeight ? cur : max),
            divs[0]
          ) as HTMLElement;
          if (currentScroll && currentScroll.scrollHeight > 300) {
            scrollContainer = currentScroll;
            break;
          }
        }
      }

      if (!scrollContainer) return false;

      const previousHeight = scrollContainer.scrollHeight;
      scrollContainer.scrollBy(0, 1500);

      let retries = 0;
      while (scrollContainer.scrollHeight === previousHeight && retries < 15) {
        await new Promise((resolve) => setTimeout(resolve, 150));
        retries++;
      }
      return scrollContainer.scrollHeight > previousHeight;
    });

    if (!scrollSuccess) {
      // Fallback: Mouse Wheel
      const dialogBox = await page.evaluateHandle(() => {
        return document.querySelector('div[role="dialog"]') || 
               document.querySelector('div[aria-label="Followers"]') || 
               document.querySelector('div[aria-label="Following"]');
      });
      
      if (dialogBox) {
        // @ts-ignore
        const box = await dialogBox.boundingBox();
        if (box) {
          await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
          await page.mouse.wheel({ deltaY: 1200 });
          await delay(600);
        }
      }
    } else {
      await delay(300);
    }

    const newUserCount = collectedUsers.length;
    if (newUserCount <= previousUsersCount) {
      attemptNoNewUsers++;
    } else {
      attemptNoNewUsers = 0;
    }

    if (attemptNoNewUsers >= 8) { // Increased tolerance
      console.log("📌 No new users loaded for 8 attempts, stopping...");
      break;
    }
    previousUsersCount = newUserCount;
  }
  return collectedUsers;
}

async function closeDialog(page: Page) {
  try {
    console.log("❎ Closing dialog...");
    await page.evaluate(() => {
      const closeBtn =
        document.querySelector('div[role="dialog"] button[aria-label="Close"]') || 
        document.querySelector('div[role="dialog"] [aria-label="Close"]') ||
        document.querySelector('div[role="dialog"] svg[aria-label="Close"]') ||
        document.querySelector('button svg[aria-label="Close"]')?.parentElement;
        
      if (closeBtn) (closeBtn as HTMLElement).click();
    });
    await delay(1000);
  } catch {
    /* ignore */
  }
}

async function scrapeUserList(
  page: Page,
  type: "following" | "followers",
  clientuser: string,
  startTime: number
): Promise<InstagramUser[]> {
  try {
    console.log(`🔄 Loading ${type} for ${clientuser}`);
    await page.goto(`https://www.instagram.com/${clientuser}/`, {
      waitUntil: "networkidle2",
      timeout: 30000,
    });

    // Flexible link selector
    const linkSelectors = [
      `a[href*="/${type}"]`,
      `a[href*="/${clientuser}/${type}"]`,
      `span[aria-label*="${type === 'followers' ? 'followers' : 'following'}"]`,
    ];

    let clicked = false;
    for (const sel of linkSelectors) {
      try {
        await page.waitForSelector(sel, { timeout: 5000 });
        console.log(`✅ Clicking ${type} link: ${sel}`);
        await page.click(sel);
        clicked = true;
        break;
      } catch { continue; }
    }

    if (!clicked) {
        console.error(`❌ Could not find link for ${type}.`);
        return [];
    }

    // Wait for any dialog to appear
    try {
        await page.waitForFunction(() => {
            return !!(document.querySelector('div[role="dialog"]') || document.querySelector('div[aria-label="Followers"]') || document.querySelector('div[aria-label="Following"]'));
        }, { timeout: 10000 });
    } catch {
        console.error(`❌ Dialog did not appear for ${type}.`);
        return [];
    }

    await delay(1200);

    const users = await scrapeUsersFromDialog(page, startTime);
    await closeDialog(page);
    return users;
  } catch (error) {
    console.error(`🚨 Error scraping ${type}:`, error);
    await closeDialog(page);
    return [];
  }
}

// --- Main Handler ---

export const POST = async (req: NextRequest) => {
  let page: Page | null = null;

  try {
    console.log("API Request Received");
    const body = await req.json();
    const { username, password, clientuser } = body;
    console.log("📦 Request received for:", clientuser || username);

    const targetUser = clientuser || username;

    if (!targetUser) {
      return NextResponse.json(
        { error: "Target user (clientuser or username) is required." },
        { status: 400 }
      );
    }

    console.log("🔐 Logging in to Instagram...");
    page = await getPageInstance(); // จะใช้ Chrome จาก Render อัตโนมัติ

    // 1. LOGIN
    const loginResult = await loginInstagram(page, username, password);
    if (!loginResult.success) {
      console.error(`❌ Login Failed: ${loginResult.reason}`);

      // 📸 Screenshot logic for Login Failure
      if (page && !page.isClosed()) {
        try {
          const screenshotBuffer = await page.screenshot({ fullPage: true });
          // Optionally, don't close here if we want to debug, but for production we should
          return new Response(screenshotBuffer as any, {
            status: 401,
            headers: { "Content-Type": "image/png" },
          });
        } catch (err) {}
      }
      return NextResponse.json({ error: loginResult.reason }, { status: 401 });
    }

    // 2. SCRAPING
    console.log(`📥 Scraping following & followers for ${targetUser}...`);
    const startTime = Date.now();

    const following = await scrapeUserList(
      page,
      "following",
      targetUser,
      startTime
    );
    await delay(1500);

    const followers = await scrapeUserList(
      page,
      "followers",
      targetUser,
      startTime
    );
    await delay(1000);

    // 3. COMPARE
    const notFollowingBack = following.filter(
      (f) => !followers.some((fol) => fol.username === f.username)
    );

    // Close clean up
    if (page && !page.isClosed()) {
      await page.close();
    }

    return NextResponse.json(
      {
        notFollowingBack,
        stats: {
          followingCount: following.length,
          followersCount: followers.length,
          notFollowingBackCount: notFollowingBack.length,
        },
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Critical Error:", error);

    // 📸 Screenshot logic for Critical Error
    if (page && !page.isClosed()) {
      try {
        const screenshotBuffer = await page.screenshot({ fullPage: true });
        await page.close();
        return new Response(screenshotBuffer as any, {
          status: 500,
          headers: { "Content-Type": "image/png" },
        });
      } catch (err) {}
    }

    return NextResponse.json(
      {
        error: error.message || "Internal Server Error",
        details: error.toString(),
      },
      { status: 500 }
    );
  }
};
