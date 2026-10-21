# Worklog

---
Task ID: 1
Agent: Main agent (Z.ai)
Task: Build a fancy Next.js beach resort web app for Terengganu, Malaysia ("Ombak Serene Resort & Chalet, Pantai Penarik") with multi-room management, EN/MS dual language, light/dark themes + 3 layout personalities, internal + OAuth (GitHub/Google) auth, Resend email, configurable pricing engine (discounts/surcharges by dates, weekdays, holidays), public API v1 with API key + rate limiting, responsive design, JS animations, rating system, and 360° room panoramas.

Work Log:
- Initialized fullstack environment (init-fullstack.sh); dev server running on port 3000.
- Assessed existing project state: beach re-theme from a prior session was mostly complete (seed, images, i18n, components, API routes, DB seeded: 5 beach rooms, 7 pricing rules, 10 MY holidays, 11 reviews, demo API key, 2 users).
- Fixed leftover forest artifact: panorama-360.tsx fallback gradient changed from dark green to deep ocean blue tones.
- Fixed leftover naming: home-view.tsx 360 tour card "The Resort Valley" → "The Resort Grounds" (EN) / "Kawasan Resor" (MS).
- Fixed mobile layout bug in account-view.tsx profile card: avatar+info now grouped with flex-1 min-w-0, action buttons wrap to full-width row on mobile (sm:w-auto on desktop).
- Verified backend via curl: /api/rooms 200; /api/v1/rooms 401 without key / 200 with x-api-key + X-RateLimit headers; pricing quote (ocean-villa 2026-12-20..24) correctly applied Year-End Peak +25%, Monsoon −12%, Long Stay −8%, Weekend +15% (Fri), Public Holiday +18% (Christmas); availability endpoint returns conflict data; burst test 60×200 then 429 with Retry-After.
- Browser-verified end-to-end with agent-browser: home hero + animated counters (EN/MS), rooms grid with filters/sort, Ocean Villa detail with working drag panorama, booking wizard (dates → live quote RM 2,557.39 with all rules itemized → details → confirmation OSR-Y8TGPSJR4), simulated Resend email captured in Admin Email Log, Malay switch (all views), light/dark themes, Grand/Modern/Cozy layouts, mobile drawer menu (390px), 360 drag rotation on mobile, login (demo credentials, sign out/sign in), account view with bookings + reviews, review submission with interactive 5-star picker (histogram recalculated 4.3★), API docs page with live "Cuba" tester (200 · 29ms), sticky footer on short and long pages.
- Final lint clean; dev.log shows all 200s, no runtime errors.

Stage Summary:
- App complete and verified: SPA on "/" with views Home/Rooms/RoomDetail/Booking/Account/Admin/APIDocs; Prisma SQLite seeded; NextAuth credentials + conditional GitHub/Google; Resend with simulated fallback + email log; pricing engine with priority-stacked rules; /api/v1 with per-key rate limits; framer-motion animations; EN/MS dictionaries; light/dark + 3 layout themes.
- Key files: src/components/resort/* (11 components), src/lib/* (i18n, pricing, auth, rate-limit, api-keys, email), src/app/api/** (rooms, bookings, reviews, pricing/quote, admin/*, auth/*, v1/*), prisma/schema.prisma, scripts/seed.ts, scripts/generate-images-beach.ts.
- Demo logins: admin@ombakserene.my / admin1234 (ADMIN), demo@ombakserene.my / demo1234. Demo API key: osk_demo_0123456789abcdef0123456789abcdef (60 req/min).

---
Task ID: 2
Agent: Main agent (Z.ai)
Task: Fix "layout changes not working" — Grand/Modern/Cozy layout personalities showed no visible difference.

Work Log:
- Reproduced in browser: switcher DID apply data-layout + --radius + localStorage correctly, but computed --font-heading was EMPTY on <html> and h1 always fell back to system sans in all 3 layouts.
- Root cause: next/font CSS variables (--font-display-serif, --font-geist-sans, --font-cozy) were declared on <body> className, while globals.css resolved --font-heading: var(--font-display-serif) on :root (html). Custom properties resolve at the defining element, so the reference failed on html and the whole --font-heading chain invalidated everywhere.
- Fix in src/app/layout.tsx: moved the 4 next/font variable classes from <body> to <html>; added a pre-paint inline script that restores the saved rs-layout from localStorage before first paint (no more default-layout flash on reload; html has suppressHydrationWarning).
- Fix in src/app/globals.css: per-layout --heading-tracking (grand 0.01em / modern -0.025em / cozy 0) and --heading-weight (700/800/800); base heading rule now font-family: var(--font-heading), var(--font-geist-sans), serif + letter-spacing + font-weight vars.
- Verified with agent-browser: grand → Playfair Display + 1rem radius; modern → Geist + -2.4px tracking + 0.5rem; cozy → Nunito + 1.5rem (cards 36px); UI dropdown click works; reload restores saved layout pre-paint; dark mode compatible; eslint clean; no console/page errors. Screenshots: scripts/fix-layout-{grand-dark,modern,cozy}.png.

Stage Summary:
- Layout personalities fully functional again: switcher changes fonts, tracking, weights and radii; persistence survives reload without flash. No DB/API changes.
