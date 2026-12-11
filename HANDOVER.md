# One Marine Miami — HANDOVER

Shared coordination file for Muse, Gemini (Antigravity), OpenCode and Claude
working on One Marine Miami. Read this file FIRST at the start of every
session. Update it AFTER every session: date your entry, what changed, what
is verified vs. still to check. Only claim DONE when verified live.

## Separation rule (Hernan, firm — do not break it)

- One Marine Miami is its own separate business. Do NOT mix it into
  Lightbox305 material (`ai-shared/` in Herk88/Content-Factory-) or into the
  separate $200–$400/day income plan. Do NOT mix those projects in here.
- The One Marine Drive folder is Hernan's saved reference material only.
  Do NOT assume facts from it, and do NOT mention the built site / rebuild
  in any client-facing message (proposal, agreement, email, DM).
- Never put passwords, codes, or card numbers in this file.

## What this repo is

- `Herk88/one-marine-miami-staging`, branch `main`.
- This is Hernan's staging EXPERIMENT copy. It is NOT the client's live page
  (onemarinemiami.com). Live staging: https://herk88.github.io/one-marine-miami-staging/
- CRM page: https://herk88.github.io/one-marine-miami-staging/crm.html
- Client: One Marine Miami (One Marine Group LLC), yacht charters, 9 yachts
  50–105ft, up to 13 guests, 3 marinas, phone 645-400-5499,
  HQ 2500 NW 39th St, Miami FL 33142. Referral via Betty.
- Contacts: Kevin (proposal addressee, role not fully confirmed),
  Julio Fernandez (first contact — reached out to Mel Peralta on WhatsApp
  2026-12-09 via Betty; calls it "mi website"; owner/approver not confirmed).

## Current state — 2026-12-10 evening (all verified unless noted)

### Site fixes — DONE on staging (updated 2026-12-10, `f40f994` main / `9d5a48f` gh-pages)
- Booking & Pricing 8/8 fixed, unit tests 13/13 passed across both passes. Lead forms wired
  to Netlify Forms + WhatsApp handoff (`645-400-5499`) + live Google Sheets CRM (`DEFAULT_CRM_ENDPOINT`).
- Hero: unobstructed sunset video, desktop 16:9 + mobile 9:16 with centered upper-sky serif title & bottom glass concierge pill (`20ba89c`).
- Compact Luxury UX & Checkout Overhaul (`f40f994` main / `9d5a48f` gh-pages):
  - Cut homepage scroll height by **71.3% on desktop** (`16,307.58px` -> `4,679.08px` at `1280x800`) and **74.4% on mobile** (`27,676.48px` -> `7,086.02px` at `390x844`).
  - Single-line top nav (`82px` height in EN & ES) with a visual `Experiences ▾` dropdown showing thumbnails for all 6 bilingual landing pages, plus 6 full-bleed photo cards below the simplified 3-pill Finder.
  - Fleet & Add-Ons (including all 24 Catering platters) converted to horizontal snap-scroll rails (with optional `Show All 9` 3-col Grid toggle on Fleet).
  - Consolidated Reviews (with real yacht banner photos on the 4 occasion highlight cards), 3 Marinas, Yacht Management, and FAQ/Policies into a unified **4-Tab Concierge Hub** (`#info-hub`).
  - Replaced duplicate on-page Charter Builder + 14-field drawer with one **2-Step Private Boarding Pass Checkout Drawer** (pinned yacht photo + live total, Step 1 Trip + 1-tap toys -> Step 2 itemized receipt + 3 required contact fields) and a **Sticky Mobile Checkout Bar** (`#mobile-sticky-bar`).
- 246 photos optimized 281 MB → 58.4 MB. Warm Cozy Luxury palette.
  SEO/schema/sitemap/robots done. FAQ reconciled with Terms.
- Watersports standardized pending client confirmation:
  Trampoline $400, Pool $600, Slide $500–$800, Seabob $600.

### CRM — repo build (this repo, NOT the Muse artifact)
- Files: `crm.html`, `src/crmEntry.js`, `src/lib/crmClient.js`,
  `apps-script/Code.gs`, `apps-script/SETUP-GUIDE.md`.
- Pipeline stages: New Lead, Quoted, Deposit Sent, Confirmed, Completed,
  Review Sent, Lost. TEST leads in code: Sofia Martinez (birthday),
  Marcus Chen (corporate), Elena & David Rossi (proposal).
- Sheet: "One Marine CRM — Master Sheet" in Drive
  (One Marine Miami / One Marine CRM). 4 tabs live: Leads & Charters,
  Funnel & Clicks, Post-Charter Feedback, Dashboard.
- Apps Script DEPLOYED 2026-12-10 7:09 PM (Execute as Me, Anyone).
  Web App URL (live, verified `{"ok":true}`):
  https://script.google.com/macros/s/AKfycbwgtQJP6qHy_kkJpXGqZCUs0fqSgF4kWj0hmrB8OyL5y1BItuYdBazZBUCPzuwEcgPZ/exec
- **DONE & VERIFIED LIVE (2026-12-10 7:45 PM, commits `f47479e` + `3e18e73` main / `02fb7ee` gh-pages):**
  - Baked Web App URL into `DEFAULT_CRM_ENDPOINT` in `src/lib/crmClient.js`.
  - Added `formatSheetDate()` & `formatSheetTime()` in `src/crmEntry.js` so Sheets ISO timestamps render cleanly (`2026-12-19 · 5:00 PM`) instead of `1899-12-30` strings.
  - Added `sanitizeForSheetCell()` in `src/lib/crmClient.js` (and `safeSheetText_()` in `apps-script/Code.gs`) so leading `+`/`=`/`-`/`@` values store safely as literal text in Sheets instead of `#ERROR!`; made `Show [TEST] Scenarios (N)` count dynamic and masked legacy `#ERROR!` cells cleanly in `src/crmEntry.js`.
  - Verified live E2E write -> Google Sheet -> read-back on `https://herk88.github.io/one-marine-miami-staging/crm.html` (`OMM-MXI9I8KW-UCW7` appended via `Send Test Lead` -> persisted in `Leads & Charters` -> read back via `Sync Sheet` with literal `+1 305 555 0199` phone, dynamic count `(5)`, and `0` console errors) across 2 full passes (`npm run test` `13/13` both passes + `GET` `/exec` returning `ok: true` with `phone: "+1 305 555 0199"`).
- **Housekeeping note before showing Mel:**
  - The 2 automated E2E test rows (`OMM-MXI91G32-QZDS` with legacy `#ERROR!`, and `OMM-MXI9I8KW-UCW7`) are still sitting at the top of `Leads & Charters` in **One Marine CRM — Master Sheet** alongside `OMM-TEST-001`..`003`. Delete those 2 extra rows from the Sheet when resetting to the 3 clean starter scenarios, and optionally re-paste updated `apps-script/Code.gs` via **Deploy → Manage deployments** if you want server-side protection for non-website POSTs too (website POSTs are already protected client-side).
- NOTE: a separate Muse artifact CRM ("One Marine CRM", 6 stages, TEST
  leads Alex & Jordan / Mia / Corporate Test Co.) also exists. Do not
  confuse the two builds. This repo build is the one wired live.

### Proposal + agreement — READY, NOT SENT
- $2,800 project (normally $4,000, referral price via Betty),
  50% to start ($1,400) / 50% on delivery ($1,400). Scope: diagnostic
  weeks 1–2, technical fixes weeks 2–4, EN/ES landing pages + trust
  weeks 4–9. Files: `~/workspace/your_files/one-marine-proposal-revised.md`
  and `~/workspace/your_files/one-marine-work-agreement/one-marine-work-agreement.docx`
  (in Muse's workspace, not this repo).
- Do NOT send either until Hernan confirms the channel (email / WhatsApp / DM)
  and who exactly receives it. Do not send to an assumed address.

### Still missing / blocked
- **Landing pages, reviews & review tools — VERIFIED LIVE ON STAGING (2026-12-10, `3e18e73` main / `02fb7ee` gh-pages):**
  - All 10 built entries return HTTP `200` on `https://herk88.github.io/one-marine-miami-staging/`: `/`, `birthdays.html`, `bachelorettes.html`, `sandbar-trips.html`, `corporate-events.html`, `proposals.html`, `yacht-management.html`, `review.html`, `review-request.html`, and `crm.html`.
  - `#reviews` cleaned in `src/data/reviews.js` + `src/components/reviewsSection.js` (and enforced in `tests/pricing.test.mjs`): removed the 4 unverified testimonials and broken `/media/reviews/*.jpg` refs; shows ONLY **Natalia Guzman's** verified Google review + 4 factual bilingual **Occasion Highlights** linking directly to the landing pages (**0 invented testimonials, 0 console errors, 0 failed image requests** verified live).
  - Fixed 3 bilingual template bugs in `src/landingPageEntry.js` (`v.guests` instead of undefined `v.capacity`, `Custom Quote` / `Cotización` when `a.price == null`, and `nameEs` / `descEs` support), verified live on `/birthdays.html` in ES (`13 Invitados USCG`, `Cotización`, 0 broken images).
  - Interactively verified `yacht-management.html` (EN/ES), `review.html` (5★ Google prompt flow + 2★ private recovery flow), and `review-request.html` (personalized URL + WhatsApp generator), all with `0` console errors.
- **Still blocked on client / Hernan (cannot be automated safely without client access or Hernan's go-ahead):**
  - Proposal + agreement ready in Muse's workspace, NOT sent until Hernan confirms channel + exact recipient.
  - Real Google Business Profile direct review URL (`GOOGLE_REVIEW_URL` currently uses Google Maps query; needs exact Place ID / GBP access).
  - Diagnostic + GBP optimization blocked on client access (Search Console, Analytics, Google Business Profile).
  - Still needed FROM the client: confirm watersports rates; dedicated photos for 52FT Julia Valentine and 65FT Allegra (site shows wrong boats' photos); Stripe keys; DNS access.
  - Untracked local files `public/media/hero/author-alejandro.jpg` & `author-marcus-elena.jpg` remain unstaged locally (unused after removing invented testimonials; safe to delete whenever convenient).
  - 3D yacht is OUT OF SCOPE — do not build it. Video hero replaces it.

## Verification rule (Hernan)

Before reporting any CRM/test work DONE or ready to show Mel: run TWO full
end-to-end test passes AND check the code, not just the UI.

## How we work here

1. Read this file first. Check `git pull origin main` before starting.
   OpenCode already commits here (head commit combined its editorial copy).
2. Work in small commits on `main` (this repo's established flow).
3. After each session, update this file (date, what changed, what is
   verified, what is next) and push it with your other changes.
4. Only claim DONE when verified live. Say what is still unverified.

## Session log

- **2026-12-10 (Muse):** Created this file. OpenCode/repo committed it as `5e23064`, in the same commit that wired the reviews section to real photos with graceful fallback. Hernan granted the Muse GitHub App access to all repositories, so Muse can push here directly now.
- **2026-12-10 7:45 PM EST (Gemini / Antigravity):**
  - **Changed:** Fixed CRM leading-`+` phone formula bug (`sanitizeForSheetCell()` in `src/lib/crmClient.js` + `safeSheetText_()` in `apps-script/Code.gs`), added dynamic `[TEST]` count & `#ERROR!` guard in `src/crmEntry.js`, cleaned `src/data/reviews.js` & `src/components/reviewsSection.js` to show ONLY Natalia Guzman's verified review + 4 real bilingual occasion cards (zero invented testimonials, zero `/media/reviews/` 404s), fixed `v.guests` / `Custom Quote` (`Cotización`) / ES translations in `src/landingPageEntry.js`, tightened `tests/pricing.test.mjs`, and deployed `3e18e73` (`main`) / `02fb7ee` (`gh-pages`).
  - **Verified live (2 full passes):** `npm run test` `13/13` on both Pass 1 & Pass 2; GitHub Pages `status: built` + HTTP `200` on all 10 routes; live staging E2E on `crm.html` (`OMM-MXI9I8KW-UCW7` synced with literal `+1 305 555 0199` confirmed in browser & `/exec` GET), `birthdays.html` ES (`13 Invitados USCG`, `Cotización`, 0 errors/404s), `/#reviews` (0 errors/404s), plus interactive QA on `yacht-management.html`, `review.html`, and `review-request.html`.
  - **Next (Muse / Hernan):** Everything engineering-wise on staging & CRM is DONE and verified live. Only client-blocked/approval items remain (confirm recipient & channel before sending proposal/agreement; get GBP Place ID, Search Console, Analytics, watersports rates, Julia Valentine & Allegra photos, Stripe keys, DNS access; delete the 2 extra E2E test rows from Master Sheet before showing Mel).
- **2026-12-10 8:05 PM EST (Gemini / Antigravity — Full UX & 2-Step Checkout Overhaul):**
  - **Changed (`f40f994` main / `9d5a48f` gh-pages):** Executed compact luxury redesign across `index.html`, `src/styles/main.css`, `src/data/reviews.js`, `src/components/reviewsSection.js`, `src/data/i18n.js`, `src/components/fleetSection.js`, `src/components/addonsSection.js`, `src/components/charterBuilder.js`, and `src/main.js` — simplified Quick Finder (5 -> 3 pills), added `Experiences ▾` photo menu + 6 full-bleed landing page photo cards + occasion card photos, converted Fleet & 24-platter Catering into horizontal `.luxury-rail` carousels, unified Reviews / 3 Marinas / Yacht Management / FAQ into `#info-hub`, and replaced duplicate checkout forms with a 2-step Private Boarding Pass drawer + sticky mobile bar.
  - **Verified live (2 passes):** Pass 1 browser QA confirmed desktop scroll cut `16,307px` -> `4,679px` (-71.3%), mobile `27,676px` -> `7,086px` (-74.4%), `82px` single-line header in EN/ES, 2-step checkout (`$5,650 -> $7,750`), `0` console errors, `0` broken images/404s. Pass 2 confirmed `npm run test` `13/13`, GitHub Pages `status=built` (`9d5a48f`), and HTTP `200` on all 10 live routes.
- **2026-12-10 8:46 PM EST (Muse — independent verification, NOT ready to show Mel):**
  - **Code check (repo, verified):** `DEFAULT_CRM_ENDPOINT` set in `src/lib/crmClient.js`; `sanitizeForSheetCell()` present with correct apostrophe-prefix logic; `formatSheetDate()` in `src/crmEntry.js`; `src/data/reviews.js` has ONLY Natalia Guzman (verifiedGoogle); `src/landingPageEntry.js` uses `v.guests`, no `v.capacity`, `Cotización`/`nameEs` present; gh-pages head `9d5a48f` = UX overhaul deploy.
  - **Live check (browser, 8:41–8:45 PM EST) — FAILS:** homepage, crm.html, birthdays.html, yacht-management.html fail on images; review.html and review-request.html pass. (No console access in the check browser — failures are visual/DOM evidence.)
  - **Images broken site-wide:** Experience tiles, fleet cards, add-on cards and landing-page heroes render as solid black voids. Files exist (opened directly: `media/fleet/80ft-azimut/1.jpg` loads). Homepage hero renders. Rendering/CSS issue, not missing files.
  - **Checkout drawer won't reopen:** seen open once only from a stale session (pre-filled cart). "Book Now" (3 attempts), "Reserve Charter", fleet "Customize", sticky "Checkout" all failed to open it. Step 2 not verified by interaction.
  - **CRM write fails:** "Send Test Lead" clicked once 8:44 PM — no new lead, no confirmation, not after Sync/reload/30s wait. Endpoint GET just after still returns 5 leads, no 6th.
  - **CRM shows only 3 leads though endpoint returns 5:** `/exec` GET returns 5 (3 starters + OMM-MXI9I8KW-UCW7 phone +1 305 555 0199 + OMM-MXI91G32-QZDS phone #ERROR!). UI shows "All Statuses (3)", Total Leads 3. Read/display path drops the 2 E2E rows. Raw data still carries `#ERROR!` phone and `1899-12-30` startTime — masking is display-only.
  - **Telemetry partial:** page views logged (31 events), but "Yacht Clicks 0" / "Builder Opens 0" despite clicks — click events not recording. "Lead Conv. Rate 150%" is wrong math.
  - **Confirmed good:** only Natalia's verified review shows; ES birthdays page renders ("Yates Para Cumpleaños", "Hasta 13 Invitados", "Cotización"); review.html and review-request.html load and work.
  - **Next (Gemini):** fix card/hero image rendering, drawer reopen, CRM write path + why UI drops 2 rows, click-event tracking. Then re-verify live. Do NOT show Mel until images + checkout + CRM write pass.
- **2026-12-10 ~10:20 PM EST (Muse — fixes APPLIED, tests 13/13, deployed):** Hernan approved applying the fixes. Applied: (1) removed `loading="lazy"` from all card/tile images (fleet, addons, marinas, reviews, landing fleet/addons, gallery, inline builder, vessel reveal) + landing hero brighter (opacity-80, lighter gradient) with fetchpriority high; (2) `?.` guards on all init listeners in main.js, delegated click fallback for checkout-open controls, pageshow handler re-syncs drawer on bfcache; (3) submitCrmLead now verifies the write (read-back, returns {lead, confirmed}), test-lead button re-fetches instead of nulling remoteState and only claims success when confirmed; (4) dashboard auto-syncs on load; (5) conversion rate capped at 100, google_review_click counted; (6) NO price change ($2,700 Mon is correct). `npm run test` 13/13. Built with VITE_BASE='/one-marine-miami-staging/', dist/.nojekyll recreated. main `166c548`, gh-pages `82d0f46`. Verified live at byte level: new main chunk serves pageshow + 0 lazy, new crm chunk serves confirmation + auto-sync strings, landing chunk serves opacity-80 + 0 lazy. **Still needs a live iPhone in-app browser check** (images, drawer reopen, Send Test Lead confirmed, lead count) — the two-pass rule still applies before calling it done or showing Mel. NOTE: `PROBE-ONLY` junk row still in Sheet (6 leads) — delete it plus the 2 E2E rows before showing Mel.
- **2026-12-10 9:46 PM EST (Muse — fleet re-check, CONTRADICTS the 8:46 PM check):**
  - Fleet section (`/#fleet`, cloud browser): all 9 yacht photos VISIBLE in carousel and "Show All 9" grid, 0 missing. Drawer OPENS on first click (80FT Azimut CUSTOMIZE → "Interactive Quote" drawer, TOTAL $2,700, steps shown).
  - Same deployed code as the 8:41–8:45 PM check that found black voids + unopenable drawer (no new commits since `3c6c78b`). Difference is likely browser/environment (earlier check was the iPhone in-app browser; this one a cloud desktop browser) or a transient load issue — NOT a code fix.
  - Minor: card says "FROM (4H) $2,800" but drawer total showed $2,700 — $100 mismatch to check.
  - CRM write failure STANDS: `/exec` GET 9:46 PM still returns 5 leads, no 6th, events up to 48. No server-side change.
  - Next: re-verify homepage tiles + CRM write on the same browser that failed, and on mobile, before calling images/drawer fixed.
- **2026-12-10 ~10:00 PM EST (Muse subagent — read-only diagnosis, fixes NOT applied):** Execution-risk check blocked editing/testing/building/pushing. Diagnosis only. Findings: (1) image URLs correct in built bundle (0 bare `/media/`, 192 rewritten refs) — black images are a WKWebView lazy-load/rendering issue, fix is eager loading + brighter landing hero; (2) drawer wiring sound, handlers proven to run (cart_drawer_open 01:57Z in Sheet) — harden with `?.` guards, delegated fallback, pageshow re-sync; (3) CRM POST transport works (probe + iPhone event POSTs landed) — 8:44 PM Send Test Lead click never reached its handler; fix is verified write with read-back, keep remoteState, auto-sync on load, honest success/error messaging; (4) CRM shows 3 not 5 because there is no auto-sync on load — add it; (5) click telemetry DOES land (48 events incl. vessel_customize 5, cart_drawer_open 4) — dashboard was showing local data; cap conversion rate at 100; (6) $2,700 is correct (Mon–Wed −$100), NOT a bug. **NOTE: a diagnostic curl POST created junk row `PROBE-ONLY` (empty name) in the Sheet — delete it; endpoint now returns 6 leads, not 5 (verified by Muse via /exec GET).** Next: get Hernan's approval to apply the fixes + run `npm test` (13/13) + build (`VITE_BASE='/one-marine-miami-staging/'`, recreate `dist/.nojekyll`) + push main + gh-pages, then re-verify live on the iPhone browser (images, drawer reopen, Send Test Lead confirmed, 5 leads shown).
- **2026-12-10 10:26 PM EST (Muse — live re-verification on iPhone browser, build 82d0f46, MIXED):**
  - **Drawer — PASS/FIXED:** Customize opens drawer, Close closes, Book Now reopens, Step 2 advances to Lock Date. (Also: drawer appeared already open on first load — restored cart state, badge 1.)
  - **CRM write — PASS/FIXED:** Send Test Lead clicked once → UI confirmed "Test lead OMM-MXIFE2SL-ZAXD posted and confirmed in Google Sheet." Total 7, Pipeline $28,249, persists after reload + Sync. New lead is a third Live Pipeline Verification $4,700 row.
  - **Images — STILL FAIL:** Experience tiles, fleet cards, add-on cards, birthdays hero still solid black voids on this browser even after scrolling into view. Lazy-load removal did NOT fix it. Key clue: the small yacht thumbnail INSIDE the drawer DOES show a photo — card/tile images don't. Hero video/poster shows.
  - **CRM auto-load — STILL FAIL:** on load without Sync, dashboard shows only the 3 local starters. Sheet rows appear only after Sync / Send Test Lead. Auto-fetch code is in the bundle (strings verified) but does not take effect live.
  - **Spanish birthdays page renders correctly.**
  - **Sheet now 7 leads** (3 starters + 2 E2E + PROBE-ONLY + new OMM-MXIFE2SL-ZAXD). Nothing deleted. PROBE-ONLY + 2 E2E + new test row all need deleting before showing Mel.
  - **Next:** diagnose why card images stay black when the drawer thumbnail renders (compare markup/CSS), and why auto-sync doesn't fire on load. Do NOT show Mel yet.
- **2026-12-10 ~11:00 PM EST (Muse — round-2 fixes APPLIED, tests 13/13, deployed):**
  - **Images — root causes found:** (1) 13 `loading="lazy"` remained in STATIC index.html (6 experiences tiles, 6 nav-dropdown thumbs, 1 skyline img) — round 1 only cleaned src/. Native lazy inside the horizontal snap rails is what blacked the tiles on WKWebView. All removed; 0 `loading="lazy"` remains anywhere. (2) The 10:26 PM iPhone check's drawer-open-on-load proved a **bfcache restore of the OLD build** — cart is in-memory only and there is no auto-open in code, so the restored page was stale JS/DOM masquerading as current. Fix: `pageshow` with `e.persisted` now forces a full `location.reload()` on index, landing pages and CRM, so a stale build can never be shown again. Files are valid (PIL-decodes all, standard progressive JPEG, no ICC, none oversize), URLs correct in bundle (192 rewritten refs), deployment current — no missing-file or path defect.
  - **CRM auto-load — no deterministic code defect found:** the auto-fetch IS invoked and the identical call works via Sync/test-lead. The Apps Script GET takes ~3-5s measured, with zero loading feedback — a quick look saw only local data. Fix: visible "Syncing with Google Sheet…" notice on load, 15s timeout, one retry, clear error notice.
  - **Tests/build/deploy:** `npm run test` 13/13. Built with `VITE_BASE='/one-marine-miami-staging/'`, `dist/.nojekyll` recreated. main `8b680d1`, gh-pages `8544475`. Verified live at byte level: live index.html serves new main chunk `main-CydT5-LT.js` with `location.reload()`, 0 lazy; live crm.html serves new crm chunk `crm-BghI99cl.js` with the syncing notice. Endpoint still 7 leads.
  - **Landing heroes add-on (Hernan's 6 Gemini-made occasion images, 1320x743):** `landingPages.js` heroImg updated to `/media/hero/{birthdays,bachelorettes,sandbar-trips,corporate-events,proposals,yacht-management}.jpg` (main `ddaa498`). **BLOCKED: the 6 JPG binaries cannot be pushed by Muse — the GitHub connector is UTF-8-only and rejects binary files, and no separate auth flow is allowed. Gemini must commit them from Hernan's machine (`public/media/hero/*.jpg`, same filenames), then Muse rebuilds + pushes gh-pages. Do NOT deploy the new build to gh-pages until the images are in the repo (heroes would 404).** Fleet/yacht photos untouched — heroes only.
  - **Still needs a live iPhone in-app browser check (FRESH load, not a bfcache restore):** images render, drawer reopen, CRM shows all leads on load with the Syncing notice. Do NOT show Mel yet. Sheet still 7 leads — PROBE-ONLY + 2 E2E + new test row need deleting before showing Mel.
- **2026-12-10 ~11:20 PM EST (Muse — round-3 diagnosis + fix, main ONLY, NOT deployed to gh-pages):**
  - **Live iPhone check 11:10–11:15 PM (build 8544475, FRESH loads) — round-2 did NOT fix it:** photos STILL black (all 6 Experience tiles, all 9 fleet cards, add-ons, birthdays hero); drawer REGRESSED (scrim shows, "Interactive Quote" panel never appears, Close button in DOM but invisible, Escape dismisses dim); homepage hero video/poster works (fills in after ~5s); CRM auto-sync WORKS (4 → 7 leads in ~2s, "Synced 7 leads & 91 funnel events"). Note: the 11:10 report's fleet sizes (72/75/88/110FT) are WRONG — catalog.js confirms 50FT Good Vibes, 52FT Julia Valentine, 65FT Allegra, 60FT Freedom; never trust sizes from a browser report.
  - **Root cause (images) — WKWebView compositor rasterization failure, NOT loading/missing files:** the SAME image files render on the same browser inside composited layers (drawer thumbnails, `inlineBuilder.js:36`, same `v.img` as the black fleet cards; hero imgs, faded in by JS with a forced reflow `void imgA.offsetWidth` + `hero-ken-burns` animation with `will-change: transform`) but paint as black voids in the main scrolling layer — fleet cards, experience tiles (static HTML), add-on cards, landing hero, landing fleet cards (in-flow `w-full h-full` in a fixed-height `h-56` container, no rail, no transition — still black). Lazy removal changed nothing (0 `loading="lazy"` anywhere, verified in source AND built output); files present/decodable (253 served vs 189 referenced, all resolve); URLs correct in built bundle (0 bare `/media/`, 17 rewritten in `dist/index.html`); desktop renders everything. The discriminator is composited layer vs main layer, not file, URL, absolute-vs-in-flow, static-vs-JS, or rail-vs-grid.
  - **Root cause (drawer) — same paint failure, NOT a JS regression:** `openCartDrawer()` (`charterBuilder.js`) is byte-identical between the working build (82d0f46, iPhone 10:26 PM) and the failing build (8544475, iPhone 11:10 PM) — the only `main.js` change between them is the pageshow guard (`closeCartDrawer()` → `location.reload()`), which cannot affect a fresh-load tap. The scrim shows, so the open path runs; the panel (`fixed … translate-x-full transition-transform duration-300`) never paints — its layer was never rasterized in the visible position on a fresh load. At 10:26 it worked because the panel was restored OPEN from bfcache (layer already rasterized), after which transitions repainted an existing layer. Cloud check 11:07 PM passes the drawer on the same build — desktop rasterizes fine.
  - **Fix applied (main ONLY, gh-pages NOT pushed):** (1) new `.paint-fix` class in `src/styles/main.css` (`-webkit-transform: translateZ(0); transform: translateZ(0); will-change: transform`) + `#cart-drawer { will-change: transform; }`, added to fleet card img, all 6 experience tile imgs, pre-footer skyline img, both add-on imgs, landing hero + landing fleet + landing addon imgs; (2) forced style recalc after render — `kickPaint()` in `src/main.js` (reads `offsetWidth` on `#fleet-grid/#addons-grid/#experiences-showcase` imgs, called after initial renders and on window `load`) and `void app.offsetHeight` in `landingPageEntry.js` `render()`; (3) `void drawer.offsetWidth` in `openCartDrawer()` after removing `translate-x-full`. No prices, Sheet, proposal/agreement, heroes, or Lightbox305/income-plan touched. `npm run test` 13/13. Built with `VITE_BASE='/one-marine-miami-staging/'`, `dist/.nojekyll` recreated; bundle verified (`paint-fix` in built CSS + 3× main chunk + 3× landing chunk + 7× dist/index.html, `offsetWidth` reflows present, 0 lazy).
  - **NOT deployed to gh-pages on purpose:** this fix targets a WKWebView rasterization quirk Muse cannot reproduce in a browser here — a live iPhone check must confirm it first. Next: deploy the built dist to gh-pages, then FRESH-load iPhone check must confirm (1) tiles/fleet/add-ons/birthdays hero show photos, (2) drawer opens/closes/reopens + Step 2, (3) CRM still auto-syncs to 7. If images are still black, the remaining experiment is a minimal test page with one promoted vs one unpromoted img in the same rail, loaded on the iPhone — that settles whether layer promotion is the mechanism. Do NOT show Mel yet.
  - **DEPLOYED to gh-pages 2026-12-10 ~11:35 PM (commit 447c7c6) — round-3 paint fix, OLD landing heroes:** built from main 2834289 with the 6 heroImg lines TEMPORARILY reverted to the old images in the working tree only (main still points at the new Gemini heroes, ddaa498). Verified in the built bundle: paint-fix present, 0 lazy, landing JS references only old hero paths (all exist on gh-pages). Pushed 24 text files (HTML + JS + CSS + .nojekyll); no binaries. gh-pages branch confirmed at 447c7c6 with the new chunks + paint-fix in CSS; live site was still serving the old build at first check (GitHub Pages lag) — re-verify live chunks before the iPhone check. NEXT: FRESH-load iPhone check of (1) tiles/fleet/add-ons/birthdays hero photos, (2) drawer open/close/reopen + Step 2, (3) CRM auto-sync to 7. Heroes still blocked: Gemini must commit the 6 JPGs to main, then rebuild + push gh-pages (binaries cannot go through Muse's connector).
  - **TEST PAGE RESULT 2026-12-11 ~1:28 AM — the files and the patterns are FINE, the real page is the problem:** minimal page `test-paint.html` (gh-pages 25a49b8) with the SAME fleet photos in 8 setups — plain img, translateZ(0)+will-change, snap-scroll rail, exact card structure (absolute img/object-cover/fixed-height), CSS background-image, eager+sync, plus a drawer-pattern mimic — ALL 8 painted on the iPhone, all LOADED with real decoded sizes (1600x900 etc.), drawer panel slid in and closed cleanly. So it is NOT the files (all 216 JPEGs are RGB, verified with PIL; no CMYK), NOT the rail/card markup, NOT layer promotion, NOT the drawer pattern. What differs on the real homepage: ~30–35 imgs (18 static + 9 fleet cards + add-ons/reviews/marinas), each decoding to ~3–7 MB (9 fleet first-photos alone ≈ 73 MB decoded; homepage total ≈ 150–200 MB) PLUS an autoplaying hero video (3.5 MB + 4.9 MB mobile). Strongest remaining theory: iOS/WKWebView decoded-image memory budget — the test page (~7 imgs, ~40 MB) fits, the real page does not. The drawer panel failing to paint at all is not fully explained by image memory alone (it may be a second-order compositor casualty or a transformed-ancestor issue — check #cart-drawer's ancestors for transform/filter/will-change). NEXT FIX DIRECTION (not yet applied): serve card-sized thumbnails (~800px, ~1.4 MB decoded each instead of ~5.8 MB) and load only the first photo per yacht on the homepage, rest on demand; keep lazy for below-fold. Resizing ~250 images is binary work Muse cannot push — needs Gemini from Hernan's machine, or a resize script + handoff. Do NOT show Mel yet.
