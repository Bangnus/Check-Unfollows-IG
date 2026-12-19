import JSZip from "jszip";

export interface InstagramUser {
  username: string;
  fullName?: string;
  profilePic?: string | null;
  profileLink: string;
  timestamp?: number;
}

export interface AnalysisStats {
  followingCount: number;
  followersCount: number;
  notFollowingBackCount: number;
  mutualCount: number;
  fansCount: number;
}

export interface AnalysisResult {
  following: InstagramUser[];
  followers: InstagramUser[];
  notFollowingBack: InstagramUser[];
  mutual: InstagramUser[];
  fans: InstagramUser[];
  stats: AnalysisStats;
}

interface RawStringListItem {
  href?: string;
  value?: string;
  timestamp?: number;
}

interface RawInstagramEntry {
  title?: string;
  string_list_data?: RawStringListItem[];
  username?: string;
  fullName?: string;
  full_name?: string;
  profilePic?: string | null;
  profile_pic_url?: string | null;
  profileLink?: string;
  timestamp?: number;
}

function extractUser(entry: RawInstagramEntry): InstagramUser | null {
  if (!entry || typeof entry !== "object") return null;

  // Support direct format (from Quick Script JSON export)
  if (typeof entry.username === "string" && entry.username.trim()) {
    const clean = entry.username.trim();
    return {
      username: clean,
      fullName: entry.fullName || entry.full_name || undefined,
      profilePic: entry.profilePic ?? entry.profile_pic_url ?? null,
      profileLink: entry.profileLink || `https://www.instagram.com/${clean}/`,
      timestamp: entry.timestamp,
    };
  }

  // Support Meta Data Export format
  const data = entry.string_list_data?.[0];
  let username = data?.value?.trim() || entry.title?.trim() || "";

  if (!username && data?.href) {
    const match = data.href.match(/instagram\.com\/(?:_u\/)?([^/?#]+)/i);
    if (match?.[1]) {
      username = match[1].trim();
    }
  }

  if (!username) return null;

  return {
    username,
    profileLink: `https://www.instagram.com/${username}/`,
    timestamp: data?.timestamp,
  };
}

function normalizeEntries(json: unknown, type: "followers" | "following"): RawInstagramEntry[] {
  if (Array.isArray(json)) {
    return json as RawInstagramEntry[];
  }
  if (json && typeof json === "object") {
    const obj = json as Record<string, unknown>;
    if (type === "following" && Array.isArray(obj.relationships_following)) {
      return obj.relationships_following as RawInstagramEntry[];
    }
    if (type === "followers" && Array.isArray(obj.relationships_followers)) {
      return obj.relationships_followers as RawInstagramEntry[];
    }
    if (Array.isArray(obj[type])) {
      return obj[type] as RawInstagramEntry[];
    }
  }
  return [];
}

function buildResult(
  followersMap: Map<string, InstagramUser>,
  followingMap: Map<string, InstagramUser>
): AnalysisResult {
  const followers = Array.from(followersMap.values());
  const following = Array.from(followingMap.values());

  const notFollowingBack: InstagramUser[] = [];
  const mutual: InstagramUser[] = [];
  const fans: InstagramUser[] = [];

  for (const [key, user] of followingMap.entries()) {
    if (followersMap.has(key)) {
      mutual.push(user);
    } else {
      notFollowingBack.push(user);
    }
  }

  for (const [key, user] of followersMap.entries()) {
    if (!followingMap.has(key)) {
      fans.push(user);
    }
  }

  // Sort by newest followed first if timestamp exists, otherwise alphabetical
  const sortUsers = (list: InstagramUser[]) =>
    list.sort((a, b) => {
      if (a.timestamp && b.timestamp) return b.timestamp - a.timestamp;
      return a.username.localeCompare(b.username);
    });

  sortUsers(notFollowingBack);
  sortUsers(mutual);
  sortUsers(fans);

  return {
    following,
    followers,
    notFollowingBack,
    mutual,
    fans,
    stats: {
      followingCount: following.length,
      followersCount: followers.length,
      notFollowingBackCount: notFollowingBack.length,
      mutualCount: mutual.length,
      fansCount: fans.length,
    },
  };
}

export function parsePastedJson(text: string): AnalysisResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("รูปแบบ JSON ไม่ถูกต้อง กรุณาตรวจสอบข้อมูลที่วางอีกครั้ง");
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("ข้อมูล JSON ต้องมีทั้ง followers และ following");
  }

  const obj = parsed as Record<string, unknown>;
  const rawFollowers = normalizeEntries(obj.followers ?? obj, "followers");
  const rawFollowing = normalizeEntries(obj.following ?? obj, "following");

  if (rawFollowers.length === 0 && rawFollowing.length === 0) {
    throw new Error("ไม่พบรายชื่อ followers หรือ following ในข้อมูล JSON นี้");
  }

  const followersMap = new Map<string, InstagramUser>();
  const followingMap = new Map<string, InstagramUser>();

  for (const entry of rawFollowers) {
    const user = extractUser(entry);
    if (user) followersMap.set(user.username.toLowerCase(), user);
  }

  for (const entry of rawFollowing) {
    const user = extractUser(entry);
    if (user) followingMap.set(user.username.toLowerCase(), user);
  }

  return buildResult(followersMap, followingMap);
}

export async function parseInstagramFiles(files: File[]): Promise<AnalysisResult> {
  if (!files.length) {
    throw new Error("กรุณาเลือกไฟล์ .zip หรือ .json จาก Instagram");
  }

  const followersMap = new Map<string, InstagramUser>();
  const followingMap = new Map<string, InstagramUser>();

  let foundFollowersFile = false;
  let foundFollowingFile = false;
  let foundHtmlExport = false;

  const processJsonContent = (fileName: string, content: string) => {
    const lowerName = fileName.toLowerCase();
    const json = JSON.parse(content) as unknown;

    // Combined export from our Quick Script
    if (
      json &&
      typeof json === "object" &&
      !Array.isArray(json) &&
      "followers" in json &&
      "following" in json
    ) {
      const obj = json as Record<string, unknown>;
      for (const entry of normalizeEntries(obj.followers, "followers")) {
        const user = extractUser(entry);
        if (user) followersMap.set(user.username.toLowerCase(), user);
      }
      for (const entry of normalizeEntries(obj.following, "following")) {
        const user = extractUser(entry);
        if (user) followingMap.set(user.username.toLowerCase(), user);
      }
      foundFollowersFile = true;
      foundFollowingFile = true;
      return;
    }

    const baseName = lowerName.split("/").pop() || lowerName;

    if (/^followers(_\d+)?\.json$/i.test(baseName)) {
      foundFollowersFile = true;
      for (const entry of normalizeEntries(json, "followers")) {
        const user = extractUser(entry);
        if (user) followersMap.set(user.username.toLowerCase(), user);
      }
    } else if (/^following(_\d+)?\.json$/i.test(baseName)) {
      foundFollowingFile = true;
      for (const entry of normalizeEntries(json, "following")) {
        const user = extractUser(entry);
        if (user) followingMap.set(user.username.toLowerCase(), user);
      }
    }
  };

  for (const file of files) {
    const lower = file.name.toLowerCase();

    if (lower.endsWith(".zip")) {
      const zip = await JSZip.loadAsync(file);
      for (const [path, entry] of Object.entries(zip.files)) {
        if (entry.dir) continue;
        const lowerPath = path.toLowerCase();
        if (
          lowerPath.endsWith(".html") &&
          (lowerPath.includes("followers") || lowerPath.includes("following"))
        ) {
          foundHtmlExport = true;
        }
        if (lowerPath.endsWith(".json")) {
          const baseName = lowerPath.split("/").pop() || "";
          if (/^(followers|following)(_\d+)?\.json$/i.test(baseName)) {
            const text = await entry.async("string");
            processJsonContent(path, text);
          }
        }
      }
    } else if (lower.endsWith(".json")) {
      const text = await file.text();
      processJsonContent(file.name, text);
    }
  }

  if (!foundFollowersFile && !foundFollowingFile) {
    if (foundHtmlExport) {
      throw new Error(
        "ไฟล์ที่อัปโหลดเป็นรูปแบบ HTML กรุณา Export ใหม่จาก Instagram โดยเลือก Format เป็น JSON ครับ"
      );
    }
    throw new Error(
      "ไม่พบไฟล์ followers_1.json และ following.json ในไฟล์ที่เลือก กรุณาตรวจสอบว่าเป็นไฟล์ Export จาก Instagram (JSON)"
    );
  }

  if (!foundFollowersFile) {
    throw new Error("ไม่พบไฟล์ followers (เช่น followers_1.json) กรุณาอัปโหลดให้ครบทั้งคู่");
  }

  if (!foundFollowingFile) {
    throw new Error("ไม่พบไฟล์ following.json กรุณาอัปโหลดให้ครบทั้งคู่");
  }

  return buildResult(followersMap, followingMap);
}
