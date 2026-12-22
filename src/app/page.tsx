"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AnalysisResult,
  InstagramUser,
  parseInstagramFiles,
  parsePastedJson,
} from "@/lib/instagram-parser";
import { BOOKMARKLET_CODE, CONSOLE_SCRIPT } from "@/lib/instagram-script";

type ModeTab = "upload" | "instant";
type ResultTab = "notFollowingBack" | "mutual" | "fans";

const PAGE_SIZE = 20;

const MODE_TABS: readonly { key: ModeTab; label: string; shortLabel: string }[] = [
  { key: "upload", label: "อัปโหลด .zip / .json", shortLabel: "อัปโหลดไฟล์" },
  { key: "instant", label: "เช็คทันที (ไม่ต้องรอ Export)", shortLabel: "เช็คทันที" },
];

const RESULT_TABS: readonly {
  key: ResultTab;
  label: string;
  shortLabel: string;
  colorVar: string;
}[] = [
  {
    key: "notFollowingBack",
    label: "เขาไม่ฟอลเรา",
    shortLabel: "เขาไม่ฟอล",
    colorVar: "var(--accent-rose)",
  },
  {
    key: "mutual",
    label: "ฟอลกันและกัน",
    shortLabel: "ฟอลกัน",
    colorVar: "var(--accent-green)",
  },
  {
    key: "fans",
    label: "เราไม่ฟอลเขา",
    shortLabel: "เราไม่ฟอล",
    colorVar: "var(--accent-blue)",
  },
];

function formatThaiDate(timestamp?: number): string | null {
  if (!timestamp) return null;
  try {
    return new Date(timestamp * 1000).toLocaleDateString("th-TH", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return null;
  }
}

function handleTabKeyDown<T extends string>(
  e: React.KeyboardEvent<HTMLButtonElement>,
  keys: readonly T[],
  currentKey: T,
  onSelect: (key: T) => void,
  idPrefix: string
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
    document.getElementById(`${idPrefix}-tab-${nextKey}`)?.focus();
  }
}

/* Uniform 1.75px stroke SVG icons */
function IconShieldLock({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l7 4v5c0 5-3.5 8.5-7 9-3.5-.5-7-4-7-9V7l7-4z" />
      <rect x="9.5" y="11" width="5" height="4" rx="1" />
      <path d="M10.5 11V9.5a1.5 1.5 0 0 1 3 0V11" />
    </svg>
  );
}

function IconUpload({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

function IconBolt({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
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

function IconSearch({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function IconArrowLeft({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  );
}

function IconDownload({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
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

function IconX({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function IconChevronDown({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="6 9 12 15 18 9" />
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

function UserAvatar({
  username,
  profilePic,
  tone,
}: {
  username: string;
  profilePic?: string | null;
  tone: ResultTab;
}) {
  const [failed, setFailed] = useState(false);

  if (profilePic && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={profilePic}
        alt={`รูปโปรไฟล์ของ ${username}`}
        width={40}
        height={40}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-10 h-10 rounded-full object-cover shrink-0 border"
        style={{ borderColor: "var(--line-hairline)" }}
      />
    );
  }

  const bgVar =
    tone === "notFollowingBack"
      ? "var(--surface-rose-tint)"
      : tone === "mutual"
        ? "var(--surface-green-tint)"
        : "var(--surface-blue-tint)";

  const colorVar =
    tone === "notFollowingBack"
      ? "var(--accent-rose)"
      : tone === "mutual"
        ? "var(--accent-green)"
        : "var(--accent-blue)";

  return (
    <span
      className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center font-bold text-sm"
      style={{ backgroundColor: bgVar, color: colorVar }}
      aria-hidden="true"
    >
      {username.charAt(0).toUpperCase()}
    </span>
  );
}

export default function Page() {
  const [mode, setMode] = useState<ModeTab>("upload");
  const [data, setData] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [pastedJson, setPastedJson] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [activeResultTab, setActiveResultTab] = useState<ResultTab>("notFollowingBack");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const flashNotice = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => {
      setStatusNotice((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const analyzeFiles = async (files: File[]) => {
    if (!files.length) return;
    setLoading(true);
    setError(null);
    try {
      const result = await parseInstagramFiles(files);
      setData(result);
      setActiveResultTab("notFollowingBack");
      setSearchQuery("");
      setCurrentPage(1);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "ไม่สามารถอ่านไฟล์ได้ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelection = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    const files = Array.from(incoming);
    setSelectedFiles(files);
    setError(null);

    if (files.length === 1 && files[0].name.toLowerCase().endsWith(".zip")) {
      void analyzeFiles(files);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelection(e.dataTransfer.files);
  };

  const handlePasteAnalyze = () => {
    if (!pastedJson.trim()) {
      setError("กรุณาวางข้อมูล JSON ที่คัดลอกมาจากสคริปต์ก่อนครับ");
      return;
    }
    setError(null);
    try {
      const result = parsePastedJson(pastedJson);
      setData(result);
      setActiveResultTab("notFollowingBack");
      setSearchQuery("");
      setCurrentPage(1);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "รูปแบบ JSON ไม่ถูกต้อง");
    }
  };

  const copyToClipboard = async (text: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      flashNotice(`คัดลอก${label}เรียบร้อยแล้ว`);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      setError("เบราว์เซอร์ไม่อนุญาตให้คัดลอกอัตโนมัติ กรุณาลองคัดลอกด้วยตนเอง");
    }
  };

  const filteredUsers: InstagramUser[] = useMemo(() => {
    if (!data) return [];
    const list = data[activeResultTab];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (u) =>
        u.username.toLowerCase().includes(q) ||
        (u.fullName && u.fullName.toLowerCase().includes(q))
    );
  }, [data, activeResultTab, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageUsers = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredUsers.slice(start, start + PAGE_SIZE);
  }, [filteredUsers, safePage]);

  const handleExportCsv = () => {
    if (!data) return;
    const rows = [
      ["index", "username", "full_name", "profile_link"],
      ...filteredUsers.map((u, idx) => [
        String(idx + 1),
        u.username,
        u.fullName || "",
        u.profileLink,
      ]),
    ];
    const csv = rows
      .map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ig-${activeResultTab}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    flashNotice("ดาวน์โหลดไฟล์ CSV แล้ว");
  };

  const mutualPercent =
    data && data.stats.followingCount > 0
      ? Math.round((data.stats.mutualCount / data.stats.followingCount) * 100)
      : 0;
  const notBackPercent =
    data && data.stats.followingCount > 0 ? 100 - mutualPercent : 0;

  const containerMaxClass = data ? "max-w-5xl" : "max-w-3xl";

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Utility Bar */}
      <header
        className="sticky top-0 z-20 border-b backdrop-blur-sm"
        style={{
          backgroundColor: "var(--surface-header)",
          borderColor: "var(--line-hairline)",
        }}
      >
        <div
          className={`${containerMaxClass} mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 transition-[max-width] duration-200`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandMark />
            <span
              className="font-semibold text-[15px] sm:text-base tracking-tight truncate"
              style={{ color: "var(--ink-primary)" }}
            >
              Check Unfollows IG
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/guide"
              className="min-h-[44px] px-3.5 py-2 rounded-full border text-xs sm:text-sm font-semibold inline-flex items-center transition-colors proof-btn-ghost"
              style={{
                backgroundColor: "var(--surface-sheet)",
                borderColor: "var(--line-hairline)",
                color: "var(--ink-primary)",
              }}
            >
              วิธีใช้งาน
            </Link>

            <div
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border shrink-0"
              style={{
                backgroundColor: "var(--surface-sheet)",
                borderColor: "var(--line-hairline)",
                color: "var(--ink-secondary)",
              }}
            >
              <IconShieldLock className="w-3.5 h-3.5" />
              <span style={{ color: "var(--accent-green)" }}>ในเครื่อง 100%</span>
            </div>
          </div>
        </div>
      </header>

      {/* Live Toast Notice */}
      <div aria-live="polite" className="sr-only">
        {statusNotice || ""}
      </div>
      {statusNotice && (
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
          <span className="truncate">{statusNotice}</span>
        </div>
      )}

      {/* Main Content */}
      <main
        className={`flex-1 w-full ${containerMaxClass} mx-auto px-4 sm:px-6 py-6 sm:py-10`}
      >
        {!data ? (
          <div className="animate-proof-reveal space-y-6">
            {/* Heading */}
            <div className="space-y-2">
              <h1
                className="text-2xl sm:text-[32px] font-bold tracking-[-0.025em] leading-tight text-balance"
                style={{ color: "var(--ink-primary)" }}
              >
                เช็คคนไม่ฟอลกลับบน Instagram
              </h1>
              <p
                className="text-sm sm:text-base max-w-[65ch]"
                style={{ color: "var(--ink-secondary)" }}
              >
                เทียบรายชื่อ Following และ Followers ได้ทันทีโดยไม่ต้องกรอกรหัสผ่าน
                ข้อมูลทั้งหมดประมวลผลในเบราว์เซอร์ของคุณเท่านั้น
              </p>
            </div>

            {/* Error Banner */}
            {error && (
              <div
                role="alert"
                className="flex items-center justify-between gap-2 pl-4 pr-1.5 py-1.5 rounded-xl border text-sm"
                style={{
                  backgroundColor: "var(--surface-rose-tint)",
                  borderColor: "var(--line-rose)",
                  color: "var(--ink-rose-strong)",
                }}
              >
                <span className="py-2">{error}</span>
                <button
                  type="button"
                  onClick={() => setError(null)}
                  aria-label="ปิดข้อความแจ้งเตือน"
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg cursor-pointer proof-btn-ghost shrink-0"
                >
                  <IconX className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Mode Switcher */}
            <div
              role="tablist"
              aria-label="เลือกวิธีตรวจสอบ"
              className="grid grid-cols-2 p-1 rounded-[14px] border gap-1"
              style={{
                backgroundColor: "var(--surface-subtle)",
                borderColor: "var(--line-hairline)",
              }}
            >
              {MODE_TABS.map((tab) => {
                const selected = mode === tab.key;
                return (
                  <button
                    key={tab.key}
                    id={`mode-tab-${tab.key}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`mode-panel-${tab.key}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => {
                      setMode(tab.key);
                      setError(null);
                    }}
                    onKeyDown={(e) =>
                      handleTabKeyDown(
                        e,
                        MODE_TABS.map((t) => t.key),
                        tab.key,
                        (k) => {
                          setMode(k);
                          setError(null);
                        },
                        "mode"
                      )
                    }
                    className="min-h-[44px] px-3 py-2 rounded-[10px] text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    style={
                      selected
                        ? {
                            backgroundColor: "var(--surface-sheet)",
                            color: "var(--ink-primary)",
                            boxShadow: "var(--shadow-active-tab)",
                          }
                        : { color: "var(--ink-secondary)" }
                    }
                  >
                    {tab.key === "upload" ? (
                      <IconUpload className="w-4 h-4 shrink-0" />
                    ) : (
                      <IconBolt className="w-4 h-4 shrink-0" />
                    )}
                    <span className="sm:hidden">{tab.shortLabel}</span>
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Mode Sheet */}
            <section
              id={`mode-panel-${mode}`}
              role="tabpanel"
              aria-labelledby={`mode-tab-${mode}`}
              className="rounded-[16px] border p-5 sm:p-7 space-y-5"
              style={{
                backgroundColor: "var(--surface-sheet)",
                borderColor: "var(--line-hairline)",
              }}
            >
              {mode === "upload" ? (
                <>
                  {/* Dropzone */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label="เลือกหรือวางไฟล์ .zip หรือ .json จาก Instagram"
                    className="rounded-[14px] border-2 border-dashed px-5 py-9 sm:py-11 text-center transition-colors cursor-pointer"
                    style={{
                      borderColor: isDragging ? "var(--accent-rose)" : "var(--line-strong)",
                      backgroundColor: isDragging
                        ? "var(--surface-rose-tint)"
                        : "var(--surface-ground)",
                    }}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".zip,.json"
                      multiple
                      className="hidden"
                      onChange={(e) => handleFileSelection(e.target.files)}
                    />
                    <div
                      className="w-12 h-12 rounded-xl mx-auto mb-3.5 flex items-center justify-center"
                      style={{
                        backgroundColor: "var(--surface-rose-tint)",
                        color: "var(--accent-rose)",
                      }}
                    >
                      <IconUpload className="w-6 h-6" />
                    </div>
                    <p
                      className="text-base font-semibold mb-1"
                      style={{ color: "var(--ink-primary)" }}
                    >
                      แตะเพื่อเลือกไฟล์ .zip จาก Instagram
                    </p>
                    <p
                      className="text-xs sm:text-sm"
                      style={{ color: "var(--ink-secondary)" }}
                    >
                      หรือลากไฟล์มาวางที่นี่ (รองรับทั้ง .zip และ followers_1.json + following.json)
                    </p>
                  </div>

                  {/* Selected Files + Action */}
                  {selectedFiles.length > 0 && (
                    <div className="space-y-3">
                      <ul className="space-y-2">
                        {selectedFiles.map((file) => (
                          <li
                            key={`${file.name}-${file.size}`}
                            className="flex items-center justify-between gap-2 pl-4 pr-1 py-1 rounded-xl border text-sm"
                            style={{
                              backgroundColor: "var(--surface-ground)",
                              borderColor: "var(--line-hairline)",
                            }}
                          >
                            <span className="truncate font-medium py-2">{file.name}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedFiles((prev) =>
                                  prev.filter((f) => f.name !== file.name)
                                )
                              }
                              aria-label={`ลบไฟล์ ${file.name}`}
                              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg cursor-pointer proof-btn-ghost shrink-0"
                              style={{ color: "var(--ink-secondary)" }}
                            >
                              <IconX className="w-4 h-4" />
                            </button>
                          </li>
                        ))}
                      </ul>

                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => void analyzeFiles(selectedFiles)}
                        className="w-full min-h-[48px] px-5 py-3 rounded-xl font-semibold transition-colors cursor-pointer disabled:opacity-60 proof-btn-rose"
                        style={{
                          backgroundColor: "var(--accent-rose)",
                          color: "var(--ink-on-accent)",
                        }}
                      >
                        {loading ? "กำลังอ่านและวิเคราะห์ไฟล์..." : "วิเคราะห์รายชื่อเลย"}
                      </button>
                    </div>
                  )}

                  {/* Collapsible Meta Export Guide */}
                  <details
                    className="group rounded-xl border"
                    style={{
                      backgroundColor: "var(--surface-ground)",
                      borderColor: "var(--line-hairline)",
                    }}
                  >
                    <summary className="min-h-[48px] px-4 py-3 flex items-center justify-between gap-2 text-sm font-semibold cursor-pointer list-none select-none">
                      <span>วิธีโหลดไฟล์ .zip (JSON) จาก Instagram</span>
                      <IconChevronDown className="w-4 h-4 transition-transform group-open:rotate-180 shrink-0" />
                    </summary>
                    <div
                      className="px-4 pb-4 pt-1 text-sm space-y-2 border-t"
                      style={{
                        borderColor: "var(--line-hairline)",
                        color: "var(--ink-secondary)",
                      }}
                    >
                      <ol className="list-decimal pl-5 space-y-1.5 pt-2">
                        <li>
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
                          </a>
                        </li>
                        <li>
                          กด <strong>Export your information</strong> →{" "}
                          <strong>Create export</strong> → เลือกบัญชี IG →{" "}
                          <strong>Export to device</strong>
                        </li>
                        <li>
                          ตรง <strong>Customize information</strong> ติ๊กเฉพาะ{" "}
                          <strong>Followers and following</strong>
                        </li>
                        <li>
                          ตั้งค่า <strong>Date range: All time</strong> และ{" "}
                          <strong>Format: JSON</strong> → กด Start export
                        </li>
                        <li>
                          เมื่อพร้อมดาวน์โหลด ให้นำไฟล์{" "}
                          <code
                            className="font-mono text-xs px-1.5 py-0.5 rounded"
                            style={{ backgroundColor: "var(--surface-code)" }}
                          >
                            .zip
                          </code>{" "}
                          มาเลือกด้านบนได้เลย
                        </li>
                      </ol>
                    </div>
                  </details>
                </>
              ) : (
                <div className="space-y-6">
                  {/* Mobile & Desktop Bookmarklet */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="text-base font-bold" style={{ color: "var(--ink-primary)" }}>
                          Bookmarklet (ใช้ได้ทั้งมือถือและคอม)
                        </h2>
                        <p className="text-xs sm:text-sm" style={{ color: "var(--ink-secondary)" }}>
                          รันบนหน้า instagram.com ที่คุณล็อกอินอยู่แล้ว เห็นผลใน 10–30 วินาที
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void copyToClipboard(BOOKMARKLET_CODE, "bookmarklet", "โค้ด Bookmarklet")
                        }
                        className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer proof-btn-rose shrink-0"
                        style={{
                          backgroundColor: "var(--accent-rose)",
                          color: "var(--ink-on-accent)",
                        }}
                      >
                        {copiedKey === "bookmarklet" ? (
                          <IconCheck className="w-4 h-4" />
                        ) : (
                          <IconCopy className="w-4 h-4" />
                        )}
                        <span>
                          {copiedKey === "bookmarklet" ? "คัดลอกแล้ว" : "Copy Bookmarklet"}
                        </span>
                      </button>
                    </div>

                    <ol
                      className="list-decimal pl-5 space-y-1.5 text-sm"
                      style={{ color: "var(--ink-secondary)" }}
                    >
                      <li>กดปุ่ม <strong>Copy Bookmarklet</strong> ด้านบน</li>
                      <li>
                        สร้างบุ๊กมาร์กใหม่ใน Chrome/Safari ตั้งชื่อว่า{" "}
                        <code
                          className="font-mono text-xs px-1.5 py-0.5 rounded"
                          style={{ backgroundColor: "var(--surface-code)" }}
                        >
                          Check IG
                        </code>{" "}
                        แล้ววางโค้ดลงในช่อง <strong>URL</strong>
                      </li>
                      <li>
                        เปิด{" "}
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
                        (ล็อกอินให้เรียบร้อย)
                      </li>
                      <li>
                        พิมพ์{" "}
                        <code
                          className="font-mono text-xs px-1.5 py-0.5 rounded"
                          style={{ backgroundColor: "var(--surface-code)" }}
                        >
                          Check IG
                        </code>{" "}
                        ในช่อง URL แล้วแตะเลือกบุ๊กมาร์ก — หน้าต่างผลลัพธ์จะเด้งขึ้นมาทันที
                      </li>
                    </ol>
                  </div>

                  <hr style={{ borderColor: "var(--line-hairline)" }} />

                  {/* Desktop Console Script */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5 max-w-md">
                      <h2 className="text-base font-bold" style={{ color: "var(--ink-primary)" }}>
                        สคริปต์สำหรับคอม (Console F12)
                      </h2>
                      <p className="text-xs sm:text-sm" style={{ color: "var(--ink-secondary)" }}>
                        เปิด instagram.com → กด F12 → แท็บ Console → วางโค้ดแล้วกด Enter
                        {" "}(ถ้าวางไม่ได้ ให้<strong>เปลี่ยนภาษาเป็นอังกฤษ EN</strong> พิมพ์{" "}
                        <code
                          className="font-mono text-xs px-1.5 py-0.5 rounded"
                          style={{ backgroundColor: "var(--surface-code)" }}
                        >
                          allow pasting
                        </code>{" "}
                        กด Enter ก่อน 1 ครั้ง แล้วค่อยวางโค้ด)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        void copyToClipboard(CONSOLE_SCRIPT, "console", "สคริปต์ Console")
                      }
                      className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold border inline-flex items-center gap-2 transition-colors cursor-pointer proof-btn-ghost shrink-0"
                      style={{
                        borderColor: "var(--line-strong)",
                        color: "var(--ink-primary)",
                        backgroundColor: "var(--surface-sheet)",
                      }}
                    >
                      {copiedKey === "console" ? (
                        <span style={{ color: "var(--accent-green)" }}>
                          <IconCheck className="w-4 h-4" />
                        </span>
                      ) : (
                        <IconCopy className="w-4 h-4" />
                      )}
                      <span>{copiedKey === "console" ? "คัดลอกแล้ว" : "Copy Script"}</span>
                    </button>
                  </div>

                  <hr style={{ borderColor: "var(--line-hairline)" }} />

                  {/* Paste JSON */}
                  <div className="space-y-2.5">
                    <label
                      htmlFor="paste-json-input"
                      className="block text-sm font-semibold"
                      style={{ color: "var(--ink-primary)" }}
                    >
                      วางข้อมูล JSON จากปุ่ม &quot;Copy JSON&quot; เพื่อดูในหน้าเว็บนี้
                    </label>
                    <textarea
                      id="paste-json-input"
                      rows={3}
                      value={pastedJson}
                      onChange={(e) => setPastedJson(e.target.value)}
                      placeholder='{"following":[...],"followers":[...]}'
                      className="w-full rounded-xl border p-3 font-mono text-xs sm:text-sm resize-y"
                      style={{
                        backgroundColor: "var(--surface-ground)",
                        borderColor: "var(--line-strong)",
                        color: "var(--ink-primary)",
                      }}
                    />
                    <button
                      type="button"
                      onClick={handlePasteAnalyze}
                      className="w-full min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer"
                      style={{
                        backgroundColor: "var(--ink-primary)",
                        color: "var(--surface-sheet)",
                      }}
                    >
                      วิเคราะห์จาก JSON
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        ) : (
          /* Results View: Light-Table Proof Sheet (2-col on lg+) */
          <div className="animate-proof-reveal space-y-5">
            {/* Top Action Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setData(null);
                  setSelectedFiles([]);
                  setError(null);
                }}
                className="min-h-[44px] px-4 py-2 rounded-full border text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors proof-btn-ghost"
                style={{
                  backgroundColor: "var(--surface-sheet)",
                  borderColor: "var(--line-hairline)",
                  color: "var(--ink-primary)",
                }}
              >
                <IconArrowLeft className="w-4 h-4" />
                <span>เช็คใหม่</span>
              </button>

              <button
                type="button"
                onClick={handleExportCsv}
                className="min-h-[44px] px-4 py-2 rounded-full border text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors proof-btn-ghost"
                style={{
                  backgroundColor: "var(--surface-sheet)",
                  borderColor: "var(--line-hairline)",
                  color: "var(--ink-primary)",
                }}
              >
                <IconDownload className="w-4 h-4" />
                <span>Export CSV</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] lg:items-start gap-5 lg:gap-6">
              {/* Signature Move: Calibrated Proportion Proof Bar */}
              <section
                aria-label="สรุปสัดส่วนการติดตาม"
                className="rounded-[16px] border p-5 sm:p-6 space-y-5 lg:sticky lg:top-24"
                style={{
                  backgroundColor: "var(--surface-sheet)",
                  borderColor: "var(--line-hairline)",
                }}
              >
                <div className="space-y-1">
                  <h1
                    className="text-xl sm:text-2xl font-bold tracking-[-0.02em]"
                    style={{ color: "var(--ink-primary)" }}
                  >
                    สรุปผลบัญชีของคุณ
                  </h1>
                  <p
                    className="text-sm font-semibold tabular-nums"
                    style={{ color: "var(--accent-rose)" }}
                  >
                    ไม่ฟอลกลับ {notBackPercent}% ของที่คุณติดตาม
                  </p>
                </div>

                {/* Calibrated Proportion Bar */}
                <div className="space-y-2.5">
                  <div
                    className="h-3 w-full rounded-full overflow-hidden flex"
                    style={{ backgroundColor: "var(--surface-subtle)" }}
                    role="img"
                    aria-label={`ฟอลกันและกัน ${mutualPercent} เปอร์เซ็นต์, ไม่ฟอลกลับ ${notBackPercent} เปอร์เซ็นต์`}
                  >
                    <div
                      className="h-full transition-all duration-300 motion-bar"
                      style={{
                        width: `${mutualPercent}%`,
                        backgroundColor: "var(--accent-green)",
                      }}
                    />
                    <div
                      className="h-full transition-all duration-300 motion-bar"
                      style={{
                        width: `${notBackPercent}%`,
                        backgroundColor: "var(--accent-rose)",
                      }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs font-medium tabular-nums">
                    <span
                      className="inline-flex items-center gap-1.5"
                      style={{ color: "var(--accent-green)" }}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: "var(--accent-green)" }}
                      />
                      ฟอลกัน {data.stats.mutualCount.toLocaleString()} ({mutualPercent}%)
                    </span>
                    <span
                      className="inline-flex items-center gap-1.5"
                      style={{ color: "var(--accent-rose)" }}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: "var(--accent-rose)" }}
                      />
                      ไม่ฟอลกลับ {data.stats.notFollowingBackCount.toLocaleString()} ({notBackPercent}%)
                    </span>
                  </div>
                </div>

                {/* Crisp 3-Column Tabular Summary */}
                <div
                  className="grid grid-cols-3 pt-4 border-t text-center"
                  style={{ borderColor: "var(--line-hairline)" }}
                >
                  <div className="px-1 sm:px-2">
                    <div className="text-[11px] sm:text-xs font-medium mb-0.5" style={{ color: "var(--ink-secondary)" }}>
                      Following
                    </div>
                    <div
                      className="text-lg sm:text-2xl font-bold tabular-nums"
                      style={{ color: "var(--ink-primary)" }}
                    >
                      {data.stats.followingCount.toLocaleString()}
                    </div>
                  </div>
                  <div
                    className="px-1 sm:px-2 border-l"
                    style={{ borderColor: "var(--line-hairline)" }}
                  >
                    <div className="text-[11px] sm:text-xs font-medium mb-0.5" style={{ color: "var(--ink-secondary)" }}>
                      Followers
                    </div>
                    <div
                      className="text-lg sm:text-2xl font-bold tabular-nums"
                      style={{ color: "var(--accent-blue)" }}
                    >
                      {data.stats.followersCount.toLocaleString()}
                    </div>
                  </div>
                  <div
                    className="px-1 sm:px-2 border-l"
                    style={{ borderColor: "var(--line-hairline)" }}
                  >
                    <div className="text-[11px] sm:text-xs font-medium mb-0.5" style={{ color: "var(--accent-rose)" }}>
                      ไม่ฟอลกลับ
                    </div>
                    <div
                      className="text-lg sm:text-2xl font-bold tabular-nums"
                      style={{ color: "var(--accent-rose)" }}
                    >
                      {data.stats.notFollowingBackCount.toLocaleString()}
                    </div>
                  </div>
                </div>
              </section>

              {/* Contact-Sheet Proof List */}
              <section
                className="rounded-[16px] border overflow-hidden min-w-0"
                style={{
                  backgroundColor: "var(--surface-sheet)",
                  borderColor: "var(--line-hairline)",
                }}
              >
                {/* Filter Tabs (fits cleanly on 375px without horizontal scroll) */}
                <div
                  role="tablist"
                  aria-label="หมวดหมู่รายชื่อ"
                  className="grid grid-cols-3 border-b"
                  style={{ borderColor: "var(--line-hairline)" }}
                >
                  {RESULT_TABS.map((tab) => {
                    const active = activeResultTab === tab.key;
                    const count =
                      tab.key === "notFollowingBack"
                        ? data.stats.notFollowingBackCount
                        : tab.key === "mutual"
                          ? data.stats.mutualCount
                          : data.stats.fansCount;

                    return (
                      <button
                        key={tab.key}
                        id={`result-tab-${tab.key}`}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-controls={`result-panel-${tab.key}`}
                        tabIndex={active ? 0 : -1}
                        onClick={() => {
                          setActiveResultTab(tab.key);
                          setCurrentPage(1);
                        }}
                        onKeyDown={(e) =>
                          handleTabKeyDown(
                            e,
                            RESULT_TABS.map((t) => t.key),
                            tab.key,
                            (k) => {
                              setActiveResultTab(k);
                              setCurrentPage(1);
                            },
                            "result"
                          )
                        }
                        className="min-h-[48px] px-1.5 sm:px-3 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer inline-flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-2"
                        style={{
                          borderColor: active ? tab.colorVar : "transparent",
                          color: active ? "var(--ink-primary)" : "var(--ink-secondary)",
                          backgroundColor: active ? "var(--surface-sheet)" : "var(--surface-ground)",
                        }}
                      >
                        <span className="sm:hidden leading-tight text-center">{tab.shortLabel}</span>
                        <span className="hidden sm:inline truncate">{tab.label}</span>
                        <span
                          className="text-[11px] sm:text-xs px-2 py-0.5 rounded-full tabular-nums font-semibold"
                          style={{
                            backgroundColor: active
                              ? "var(--surface-subtle)"
                              : "var(--surface-badge-idle)",
                            color: active ? tab.colorVar : "var(--ink-secondary)",
                          }}
                        >
                          {count.toLocaleString()}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div
                  id={`result-panel-${activeResultTab}`}
                  role="tabpanel"
                  aria-labelledby={`result-tab-${activeResultTab}`}
                >
                  {/* Search Bar */}
                  <div
                    className="p-3 sm:p-4 border-b"
                    style={{ borderColor: "var(--line-hairline)" }}
                  >
                    <div className="relative">
                      <span
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        style={{ color: "var(--ink-muted)" }}
                      >
                        <IconSearch className="w-4 h-4" />
                      </span>
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setCurrentPage(1);
                        }}
                        placeholder="ค้นหา username หรือชื่อ..."
                        aria-label="ค้นหารายชื่อ"
                        className="w-full min-h-[44px] pl-10 pr-12 py-2 rounded-xl border text-sm"
                        style={{
                          backgroundColor: "var(--surface-ground)",
                          borderColor: "var(--line-hairline)",
                          color: "var(--ink-primary)",
                        }}
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery("");
                            setCurrentPage(1);
                          }}
                          aria-label="ล้างคำค้นหา"
                          className="absolute right-0.5 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg cursor-pointer proof-btn-ghost"
                          style={{ color: "var(--ink-secondary)" }}
                        >
                          <IconX className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Proof List Rows */}
                  {pageUsers.length === 0 ? (
                    <div className="py-14 px-6 text-center space-y-1">
                      <p className="font-semibold text-base" style={{ color: "var(--ink-primary)" }}>
                        ไม่พบรายชื่อในหมวดนี้
                      </p>
                      <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                        {searchQuery
                          ? `ไม่มีบัญชีที่ตรงกับ "${searchQuery}"`
                          : "ไม่มีรายชื่อที่ตรงเงื่อนไขนี้"}
                      </p>
                    </div>
                  ) : (
                    <ul className="divide-y" style={{ borderColor: "var(--line-hairline)" }}>
                      {pageUsers.map((user, idx) => {
                        const rowNumber = String((safePage - 1) * PAGE_SIZE + idx + 1).padStart(
                          3,
                          "0"
                        );
                        const dateText = formatThaiDate(user.timestamp);

                        return (
                          <li
                            key={user.username}
                            className="px-3 sm:px-5 py-3 flex items-center justify-between gap-2.5 sm:gap-3 transition-colors proof-row"
                            style={{ borderColor: "var(--line-hairline)" }}
                          >
                            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                              <span
                                className="text-xs font-medium tabular-nums w-7 shrink-0 hidden sm:inline-block"
                                style={{ color: "var(--ink-muted)" }}
                              >
                                {rowNumber}
                              </span>

                              <UserAvatar
                                username={user.username}
                                profilePic={user.profilePic}
                                tone={activeResultTab}
                              />

                              <div className="min-w-0">
                                <a
                                  href={user.profileLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="block font-semibold text-sm sm:text-[15px] truncate hover:underline"
                                  style={{ color: "var(--ink-primary)" }}
                                >
                                  @{user.username}
                                </a>
                                <span
                                  className="block text-xs truncate"
                                  style={{ color: "var(--ink-secondary)" }}
                                >
                                  {user.fullName ||
                                    (dateText ? `ติดตามเมื่อ ${dateText}` : "Instagram")}
                                </span>
                              </div>
                            </div>

                            <a
                              href={user.profileLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-[44px] px-3 sm:px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                              style={{
                                backgroundColor: "var(--surface-blue-tint)",
                                color: "var(--accent-blue)",
                              }}
                            >
                              <span>ดูโปรไฟล์</span>
                              <IconExternal className="w-3.5 h-3.5" />
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div
                      className="px-3 sm:px-5 py-3.5 border-t flex items-center justify-between gap-2"
                      style={{
                        borderColor: "var(--line-hairline)",
                        backgroundColor: "var(--surface-ground)",
                      }}
                    >
                      <button
                        type="button"
                        disabled={safePage <= 1}
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        className="min-h-[44px] px-4 py-2 rounded-xl border text-sm font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed proof-btn-ghost"
                        style={{
                          backgroundColor: "var(--surface-sheet)",
                          borderColor: "var(--line-hairline)",
                          color: "var(--ink-primary)",
                        }}
                      >
                        ก่อนหน้า
                      </button>

                      <span
                        className="text-xs sm:text-sm font-medium tabular-nums"
                        style={{ color: "var(--ink-secondary)" }}
                      >
                        หน้า {safePage} / {totalPages}
                      </span>

                      <button
                        type="button"
                        disabled={safePage >= totalPages}
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        className="min-h-[44px] px-4 py-2 rounded-xl border text-sm font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed proof-btn-ghost"
                        style={{
                          backgroundColor: "var(--surface-sheet)",
                          borderColor: "var(--line-hairline)",
                          color: "var(--ink-primary)",
                        }}
                      >
                        ถัดไป
                      </button>
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
