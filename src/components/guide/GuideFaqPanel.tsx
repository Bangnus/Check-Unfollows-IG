import React from "react";
import { GUIDE_FAQ } from "@/lib/guide-content";

export function GuideFaqPanel() {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold" style={{ color: "var(--ink-primary)" }}>
        คำถามที่พบบ่อย
      </h2>

      <div className="space-y-3">
        {GUIDE_FAQ.map((item) => (
          <details
            key={item.q}
            className="group rounded-xl border"
            style={{
              backgroundColor: "var(--surface-ground)",
              borderColor: "var(--line-hairline)",
            }}
          >
            <summary className="min-h-[48px] px-4 py-3 font-semibold text-sm flex items-center justify-between gap-2 cursor-pointer list-none select-none">
              <span>{item.q}</span>
              <span
                className="text-base leading-none transition-transform group-open:rotate-45 shrink-0"
                style={{ color: "var(--ink-secondary)" }}
                aria-hidden="true"
              >
                +
              </span>
            </summary>
            <div
              className="px-4 pb-4 pt-2 text-sm leading-relaxed border-t"
              style={{
                borderColor: "var(--line-hairline)",
                color: "var(--ink-secondary)",
              }}
            >
              {item.a}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
