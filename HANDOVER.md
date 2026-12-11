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

### Site fixes — DONE on staging
- Booking & Pricing 8/8 fixed, unit tests 9/9 passed. Lead forms wired
  (Netlify Forms activate on deploy; WhatsApp handoff to 645-400-5499 live).
- Hero: unobstructed sunset video, desktop 16:9 + mobile 9:16.
  246 photos optimized 281 MB → 58.4 MB. Warm Cozy Luxury palette.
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
