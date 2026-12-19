# Design System — Check Unfollows IG

## Visual World: Light-Table Proof (Contact Sheet)

A calm, high-contrast working surface modeled on a photographer's light-table proof sheet. Supports both **Light** (`#FAF8F5` ground / `#FFFFFF` sheet) and **Dark** (`#121210` ground / `#1B1B18` sheet) via `prefers-color-scheme`, bounded by single hairline borders (`--line-hairline`), with rose-vermilion proof ink (`--accent-rose`) marking non-followers and primary actions, engagement blue (`--accent-blue`) for outbound profile links, and emerald (`--accent-green`) for mutuals.

## Color Tokens (`src/app/globals.css`)

| Role | Token | Light | Dark | Usage |
| :--- | :--- | :--- | :--- | :--- |
| Ground | `--surface-ground` | `#FAF8F5` | `#121210` | Page canvas, dropzone resting state, search input ground |
| Working Sheet | `--surface-sheet` | `#FFFFFF` | `#1B1B18` | Primary mode container, proportion summary, contact-sheet list |
| Subtle Surface | `--surface-subtle` | `#F3F0EA` | `#252420` | Segmented tab track, proportion bar track |
| Primary Ink | `--ink-primary` | `#141413` | `#F5F3EE` | Headings, usernames, primary counts |
| Secondary Ink | `--ink-secondary` | `#57534E` | `#C2BDB4` | Descriptions, metadata, inactive tabs |
| Muted Ink | `--ink-muted` | `#6E6862` | `#9C968D` | Row index numbers (`001`), search icon |
| Proof Rose (Primary) | `--accent-rose` | `#E11D48` | `#F43F5E` | Primary CTA, non-follower count & proportion segment, focus ring |
| Engagement Blue | `--accent-blue` | `#1D4ED8` | `#60A5FA` | Outbound profile links, follower count, fans badge |
| Mutual Emerald | `--accent-green` | `#15803D` | `#4ADE80` | Mutual count & proportion segment, local-privacy shield |
| Hairline Border | `--line-hairline` | `#E7E5E0` | `#2E2D28` | Sheet borders, row dividers |
| Strong Border | `--line-strong` | `#D6D3CD` | `#424039` | Dropzone dashed border, secondary buttons, textarea |

## Typography (`src/app/layout.tsx`)

- **Primary Stack:** `Anuphan` (native Thai + Latin geometric-humanist typeface from Google Fonts, Cadson Demak) with `Noto Sans Thai` and system fallbacks.
- **Tabular Data:** `.tabular-nums` (`font-variant-numeric: tabular-nums`) applied to all statistics, percentages, pagination counters, and contact-sheet row indices (`001`, `002`, ...).
- **Monospace:** Used strictly for code tokens (`Check IG`, `.zip`, JSON paste input), never as decorative typography.

## Layout & Responsive Breakpoints

- **Mobile (`375px`):** Single-column shell, compact tab labels (`อัปโหลดไฟล์` / `เช็คทันที`, `ไม่ฟอลกลับ` / `ฟอลกัน` / `ไม่ได้ติดตามกลับ`) that fit without horizontal scroll, `flex-wrap` proportion legend, and minimum `44×44px` touch targets on every control.
- **Tablet (`768px`):** Full tab labels inside `max-w-3xl` (upload) / `max-w-5xl` (results), visible row numbers (`001`, `002`, ...).
- **Desktop (`1024px`–`1440px`):** Results view expands to a balanced 2-column layout (`lg:grid-cols-[320px_1fr]`) with a sticky Proportion Proof Summary on the left and the Contact-Sheet Proof List on the right.

## Accessibility & Performance

- Full WAI-ARIA Tabs pattern (`role="tablist"`, `role="tab"`, `aria-controls`, `role="tabpanel"`, `aria-labelledby`, `ArrowLeft`/`ArrowRight`/`Home`/`End` keyboard navigation).
- `UserAvatar` uses `loading="lazy"`, `decoding="async"`, explicit `width`/`height`, and `onError` fallback to the initial-letter badge when expired Instagram CDN URLs fail.
- `prefers-reduced-motion: reduce` disables entrance slide and smooth-scroll while keeping instant color/opacity state feedback intact.

## Signature Move

- **Calibrated Proportion Proof Bar:** A horizontal dual-segment bar (`--accent-green` Mutual vs `--accent-rose` Not Following Back) placed above the 3-column tabular summary and numbered contact-sheet user rows (`001`, `002`, ...).
