# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

General Instagram users in Thailand, primarily on mobile devices (with desktop support), who occasionally check which accounts do not follow them back.

## Product Purpose

Check Unfollows IG lets Instagram users compare their following and followers lists safely and quickly without entering their Instagram password or risking account lockouts. Success means a user on a phone or computer can go from opening the page to viewing, searching, and acting on their non-followers list in seconds.

## Positioning

100% client-side Instagram unfollow checker supporting two password-free workflows in one responsive web app:
1. Uploading an official Meta Accounts Center export (`.zip` or `.json` files) parsed locally in the browser with `jszip`.
2. Running an instant check via Bookmarklet (mobile & desktop) or Browser Console script on an already logged-in `instagram.com` tab, with optional JSON paste-back for full analysis.

## Operating Context

- Primary usage scene: mobile browsers (Chrome/Safari on phones) in everyday daylight or indoor lighting, alongside desktop browsers.
- Users obtain `.zip` exports from Meta Accounts Center (`connections/followers_and_following/followers_*.json` and `following.json`), or copy a Bookmarklet/Console script to run directly on `instagram.com`.
- Primary language: Thai (`th`), using clear everyday Thai copy.

## Capabilities and Constraints

- Confirmed capabilities:
  - Client-side parsing of `.zip` and `.json` exports (`followers_*.json`, `following.json`, and Quick Script JSON output) with clear error handling (including detecting HTML exports).
  - Instant Check mode providing copyable Bookmarklet (mobile + desktop) and Console script (desktop) plus a JSON paste analyzer.
  - Results view with summary counts, 3 tabs (Not Following Back, Mutual, Fans), real-time search filter, clickable Instagram profile links, followed date (when timestamp is present), and CSV export.
- Technical constraints:
  - Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4, `jszip`.
  - No passwords or user data are ever sent to or stored on a server.
  - Zero Puppeteer/backend dependency required for the primary user flow.

## Brand Commitments

- Brand name: **Check Unfollows IG**
- Primary language: Thai

## Evidence on Hand

- Existing working parser (`src/lib/instagram-parser.ts`) and instant script/bookmarklet (`src/lib/instagram-script.ts`).
- No external testimonials, user counts, or press claims exist; do not fabricate any.

## Product Principles

- **Zero-password trust:** Every step makes it obvious that data stays on the user's device and never asks for Instagram credentials.
- **Mobile-first clarity:** Touch targets, reading flow, and upload/copy actions are designed for one-handed phone use first, scaling cleanly to desktop.
- **Two clear paths, zero dead ends:** Users choose immediately between uploading a Meta export or running the instant Bookmarklet/Script, with actionable recovery whenever a file or format is wrong.
- **Actionable results:** Users can immediately scan, filter, open Instagram profiles, or export CSV without clutter.

## Accessibility & Inclusion

- High-contrast text (WCAG AA ≥ 4.5:1 for body, ≥ 3:1 for large text), visible keyboard focus states, minimum 44×44px touch targets on mobile, and `prefers-reduced-motion` support.
