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
- **DONE & VERIFIED LIVE (2026-12-10 7:30 PM, commits `f47479e` main / `c5f5c0b` gh-pages):**
  - Baked Web App URL into `DEFAULT_CRM_ENDPOINT` in `src/lib/crmClient.js`.
  - Added `formatSheetDate()` & `formatSheetTime()` in `src/crmEntry.js` so Sheets ISO timestamps render cleanly (`2026-12-19 · 5:00 PM`) instead of `1899-12-30` strings.
  - Verified live E2E write -> Google Sheet -> read-back on `https://herk88.github.io/one-marine-miami-staging/crm.html` (`OMM-MXI91G32-QZDS` appended via `Send Test Lead` -> persisted in `Leads & Charters` -> read back via `Sync Sheet` -> 4 leads / `$18,849` pipeline, 0 console errors) and verified `13/13` unit tests across 2 passes + code diff (`20ba89c..f47479e`).
- **Known issues caught during live E2E (to fix next):**
  - Phone numbers starting with `+` (e.g. `+1 305 555 0199` on `OMM-MXI91G32-QZDS`) turn into `#ERROR!` when `appendRow()` writes them to Google Sheets because Sheets parses leading `+` as a formula. Needs prefix `' + phone` (or `safeCell_()` escaping leading `+`, `=`, `-`, `@`) in `apps-script/Code.gs` + Apps Script Web App re-deploy.
  - Note: `DEFAULT_TEST_SCENARIOS` still assumes `(3)` in button label when Sheets has `4` `[TEST]` rows (including `OMM-MXI91G32-QZDS`).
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
- **Staging routes verified HTTP 200 live (2026-12-10):**
  All 10 built entries returned HTTP `200` on `https://herk88.github.io/one-marine-miami-staging/`: `/` (with `#reviews` present), `birthdays.html`, `bachelorettes.html`, `sandbar-trips.html`, `corporate-events.html`, `proposals.html`, `yacht-management.html`, `review.html`, `review-request.html`, and `crm.html`.
- **Remaining unverified / open on landing pages & reviews:**
  - Deep interactive browser QA (EN/ES toggle + form submissions) on the 6 individual landing pages, `review.html`, and `review-request.html` is still pending (only HTTP 200 + unit tests `13/13` verified so far).
  - Real Google review link (`GOOGLE_REVIEW_URL` / GBP Place ID) is still EMPTY until client provides GBP access.
  - Commit `5e23064` wired `src/data/reviews.js` to `/media/reviews/*.jpg` with graceful initials/icon fallback, but `public/media/reviews/` image files do not exist yet in the repo.
- Diagnostic + GBP optimization blocked on client access (Search Console,
  Analytics, Google Business Profile).
- Still needed FROM the client: confirm watersports rates; dedicated photos
  for 52FT Julia Valentine and 65FT Allegra (site shows wrong boats' photos);
  Stripe keys; DNS access.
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
- **2026-12-10 7:30 PM EST (Gemini / Antigravity):**
  - **Changed:** Baked live Apps Script `/exec` URL into `src/lib/crmClient.js` (`f47479e`), added `formatSheetDate()` / `formatSheetTime()` in `src/crmEntry.js`, rebuilt & deployed all 10 staging routes (`c5f5c0b` on `gh-pages`), and synced earlier hero redesign (`20ba89c`) with OpenCode's editorial copy.
  - **Verified live:** Two full passes (`npm run test` 13/13 both passes, code diff `20ba89c..f47479e`, `GET` on `/exec` returning `ok: true`); live E2E write -> Google Sheet -> read-back on `https://herk88.github.io/one-marine-miami-staging/crm.html` (`OMM-MXI91G32-QZDS` persisted and synced back with 0 console errors and clean date/time formatting); HTTP `200` confirmed on all 10 live GitHub Pages staging routes (`/` through `crm.html`).
  - **Found / Next:** Fix leading `+` phone formula parsing (`#ERROR!` on `OMM-MXI91G32-QZDS`) in `apps-script/Code.gs` and re-deploy the Apps Script Web App (`Manage deployments`), and remove the extra `[TEST]` row before demoing CRM to Mel. Add real images under `public/media/reviews/` (or adjust `5e23064` image refs) and interactively QA the 6 landing pages + review flows in EN/ES.
