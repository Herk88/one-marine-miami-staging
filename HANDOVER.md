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
  Web App URL (live, verified `{"ok":true}` with the 3 TEST leads):
  https://script.google.com/macros/s/AKfycbwgtQJP6qHy_kkJpXGqZCUs0fqSgF4kWj0hmrB8OyL5y1BItuYdBazZBUCPzuwEcgPZ/exec
- NEXT (Gemini): bake that URL into `DEFAULT_CRM_ENDPOINT` in
  `src/lib/crmClient.js` (still `''` in repo), run `npm run test`
  (expect 13/13), build with `$env:VITE_BASE = '/one-marine-miami-staging/'`,
  recreate `dist/.nojekyll`, push main + gh-pages, confirm
  `.../crm.html` live, then verify end-to-end: submit a test lead,
  confirm it writes to the Sheet and reads back into crm.html.
- Known quirk: demo Start Times show as 1899-12-30 dates in the endpoint
  JSON because Sheets parsed "14:00" strings as times. Cosmetic.
- NOTE: a separate Muse artifact CRM ("One Marine CRM", 6 stages, TEST
  leads Alex & Jordan / Mia / Corporate Test Co.) also exists. Do not
  confuse the two builds. This repo build is the one being wired live.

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
- Landing pages + reviews: commit `13b2e47` (2026-12-10 20:19 UTC) says it
  added 6 bilingual landing pages, a reviews section and a post-charter
  review system — VERIFY live on staging before calling them done.
  Real Google review link is still EMPTY until GBP Place ID / access exists.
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

- 2026-12-10 (Muse): Created this file. Gemini committed it as `5e23064`,
  in the same commit that wired the reviews section to real photos with
  graceful fallback. Hernan granted the Muse GitHub App access to all
  repositories, so Muse can push here directly now.
- NEXT: verify landing pages + reviews section live on staging. Gemini's
  CRM endpoint bake-in (`DEFAULT_CRM_ENDPOINT`) still pending.
