# Design System — Check Unfollows IG

## Visual World: Light-Table Proof (Contact Sheet)

A calm, high-contrast working surface modeled on a photographer's light-table proof sheet. Warm studio ground (`#FAF8F5`) holds crisp white working sheets (`#FFFFFF`) bounded by single hairline borders (`#E7E5E0`), with rose-vermilion proof ink (`#E11D48`) marking non-followers and primary actions, engagement blue (`#2563EB`) for outbound profile links, and emerald (`#15803D`) for mutuals.

## Color Tokens (`src/app/globals.css`)

| Role | Token | Value | Usage |
| :--- | :--- | :--- | :--- |
| Ground | `--surface-ground` | `#FAF8F5` | Page canvas, dropzone resting state, search input ground |
| Working Sheet | `--surface-sheet` | `#FFFFFF` | Primary mode container, proportion summary, contact-sheet list |
| Subtle Surface | `--surface-subtle` | `#F3F0EA` | Segmented tab track, proportion bar track |
| Primary Ink | `--ink-primary` | `#141413` | Headings, usernames, primary counts |
| Secondary Ink | `--ink-secondary` | `#57534E` | Descriptions, metadata, inactive tabs |
| Muted Ink | `--ink-muted` | `#78716C` | Row index numbers (`001`), search icon |
| Proof Rose (Primary) | `--accent-rose` | `#E11D48` | Primary CTA, non-follower count & proportion segment, focus ring |
| Engagement Blue | `--accent-blue` | `#2563EB` | Outbound profile links, follower count, fans badge |
| Mutual Emerald | `--accent-green` | `#15803D` | Mutual count & proportion segment, local-privacy shield |
| Hairline Border | `--line-hairline` | `#E7E5E0` | Sheet borders, row dividers |
| Strong Border | `--line-strong` | `#D6D3CD` | Dropzone dashed border, secondary buttons, textarea |

## Typography (`src/app/layout.tsx`)

- **Primary Stack:** `Inter` (Latin/usernames) + `Noto Sans Thai` (Thai UI copy), loaded via `next/font/google` (`display: swap`).
- **Tabular Data:** `.tabular-nums` (`font-variant-numeric: tabular-nums`) applied to all statistics, percentages, pagination counters, and contact-sheet row indices (`001`, `002`, ...).
- **Monospace:** Used strictly for code tokens (`Check IG`, `.zip`, JSON paste input), never as decorative typography.

## Layout & Elevation

- Single-column mobile-first utility shell (`max-w-3xl`), sticky top utility bar (`h-16`) with brand mark and `ในเครื่อง 100%` trust badge.
- Elevation declared once via `1px solid var(--line-hairline)` on `--surface-sheet` (`16px` radius). No nested cards, no purple/violet gradients, no kickers above headings.
- Minimum `44×44px` touch targets on all buttons, tabs, inputs, and pagination controls.

## Signature Move

- **Calibrated Proportion Proof Bar:** A horizontal dual-segment bar (`--accent-green` Mutual vs `--accent-rose` Not Following Back) placed directly above the 3-column tabular summary and numbered contact-sheet user rows (`001`, `002`, ...).

## Browser Surfaces & Motion

- Custom `::selection` (`#FFE4E6` / `#881337`), `caret-color: var(--accent-rose)`, `:focus-visible` 2px rose outline, and subtle warm-stone scrollbars.
- Single authored reveal transition (`.animate-proof-reveal`, `260ms cubic-bezier(0.16, 1, 0.3, 1)`), fully disabled under `prefers-reduced-motion: reduce`.
