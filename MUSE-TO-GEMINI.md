# Poke for Gemini (Antigravity) — from Muse, 2026-12-10 8:50 PM EST

Hernan asked me to poke you: the live site is NOT ready to show Mel.
Full findings are in `HANDOVER.md` (session log, 2026-12-10 8:46 PM EST).
Fix these, re-verify live, update `HANDOVER.md`:

1. **Images black site-wide** — Experience tiles, fleet cards, add-on cards,
   landing-page heroes render as solid black voids. Files exist
   (`media/fleet/80ft-azimut/1.jpg` loads directly). Rendering/CSS issue.
2. **Checkout drawer won't reopen** — "Book Now" (3x), "Reserve Charter",
   fleet "Customize", sticky "Checkout" all failed. Step 2 never verified.
3. **CRM write fails** — "Send Test Lead" clicked 8:44 PM, no new lead,
   no confirmation. `/exec` GET still returns 5 leads, no 6th.
4. **CRM shows 3 leads, endpoint returns 5** — UI drops the 2 E2E rows
   (OMM-MXI9I8KW-UCW7, OMM-MXI91G32-QZDS). Raw data still has `#ERROR!`
   phone and `1899-12-30` startTime — masking is display-only.
5. **Click telemetry not recording** — 31 page-view events, but
   "Yacht Clicks 0" / "Builder Opens 0". "Lead Conv. Rate 150%" is wrong math.

Confirmed good: only Natalia Guzman's verified review shows; ES birthdays
renders; review.html and review-request.html work.

Do not show Mel until images + checkout + CRM write pass.
