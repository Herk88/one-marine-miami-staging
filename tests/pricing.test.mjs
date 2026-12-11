import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { FLEET, ADDONS, CATERING_PLATTERS, MARINAS } from '../src/data/catalog.js';
import { LANDING_PAGES, LANDING_PAGE_ORDER } from '../src/data/landingPages.js';
import {
  REVIEW_STATS,
  CREDENTIALS,
  REVIEWS,
  OCCASION_HIGHLIGHTS,
  buildGuestReviewUrl,
  buildReviewRequestMessage,
} from '../src/data/reviews.js';
import {
  PIPELINE_STATUSES,
  DEFAULT_TEST_SCENARIOS,
  normalizeCrmEndpoint,
  sanitizeForSheetCell,
  buildLeadPayload,
  buildEventPayload,
  buildFeedbackPayload,
  computeFunnelMetrics,
} from '../src/lib/crmClient.js';
import {
  filterFleet,
  calculateCharterQuote,
  isWeekdayRate,
  isWeekendRate,
  getDefaultMultiDayEnd,
} from '../src/lib/pricing.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.resolve(__dirname, '../public');

test('1. filterFleet Under $2,000 returns all 3 eligible vessels', () => {
  const res = filterFleet(FLEET, { price: 'under2000' });
  assert.equal(res.length, 3);
  assert.deepEqual(
    res.map((v) => v.id),
    ['50ft-sea-ray', '53ft-azimut-el-faraon', '50ft-azimut-good-vibes']
  );
});

test('2. All 9 yachts have strictly increasing 4h < 6h < 8h < fullDay rates and consistent FT naming', () => {
  assert.equal(FLEET.length, 9);
  for (const v of FLEET) {
    assert.match(v.name, /^\d+FT /);
    assert.ok(v.rates['4h'] < v.rates['6h'], `${v.id} 4h < 6h failed`);
    assert.ok(v.rates['6h'] < v.rates['8h'], `${v.id} 6h < 8h failed`);
    assert.ok(v.rates['8h'] < v.rates.fullDay, `${v.id} 8h < fullDay failed`);
  }
});

test('3. 50FT Sea Ray applies automatic 10% small-group discount for <10 guests and 0% for >=10 guests', () => {
  const qSmall = calculateCharterQuote({
    vesselId: '50ft-sea-ray',
    duration: '4h',
    guests: 4,
    date: '2026-12-12', // Saturday (no weekday perk)
    startTime: '10:30',
    addonIds: [],
    cateringItems: [],
  });
  assert.equal(qSmall.smallGroupDiscount, 150);
  assert.equal(qSmall.finalTotal, 1349);

  const qLarge = calculateCharterQuote({
    vesselId: '50ft-sea-ray',
    duration: '4h',
    guests: 11,
    date: '2026-12-12',
    startTime: '10:30',
    addonIds: [],
    cateringItems: [],
  });
  assert.equal(qLarge.smallGroupDiscount, 0);
  assert.equal(qLarge.finalTotal, 1499);
});

test('4. Mon-Wed weekday discount applies Mon/Wed and NOT Thursday or Saturday', () => {
  assert.equal(isWeekdayRate('2026-12-14'), true); // Monday
  assert.equal(isWeekdayRate('2026-12-16'), true); // Wednesday
  assert.equal(isWeekdayRate('2026-12-17'), false); // Thursday
  assert.equal(isWeekendRate('2026-12-17'), true); // Thursday is weekend
  assert.equal(isWeekendRate('2026-12-12'), true); // Saturday

  const qWed = calculateCharterQuote({
    vesselId: '80ft-azimut',
    duration: '4h',
    guests: 8,
    date: '2026-12-16',
    addonIds: [],
    cateringItems: [],
  });
  assert.equal(qWed.weekdayDiscount, 100);

  const qThu = calculateCharterQuote({
    vesselId: '80ft-azimut',
    duration: '4h',
    guests: 8,
    date: '2026-12-17',
    addonIds: [],
    cateringItems: [],
  });
  assert.equal(qThu.weekdayDiscount, 0);
});

test('5. 6h minimum violation blocks 4h charter with Water Slide or Floating Pool and clears on 6h', () => {
  const blocked = calculateCharterQuote({
    vesselId: '80ft-azimut',
    duration: '4h',
    guests: 8,
    date: '2026-12-19',
    addonIds: ['waterslide', 'floating-pool'],
    cateringItems: [],
  });
  assert.equal(blocked.canSubmit, false);
  assert.equal(blocked.violations.filter((v) => v.type === 'min_hours').length, 2);

  const allowed = calculateCharterQuote({
    vesselId: '80ft-azimut',
    duration: '6h',
    guests: 8,
    date: '2026-12-19',
    addonIds: ['waterslide', 'floating-pool'],
    cateringItems: [],
  });
  assert.equal(allowed.canSubmit, true);
  assert.equal(allowed.addonsTotal, 1100);
});

test('6. 105FT Dominator Senay prices Floating Pool as $0 (included, no 6h block) and Water Slide as $800', () => {
  const q4hPool = calculateCharterQuote({
    vesselId: '105ft-dominator-senay',
    duration: '4h',
    guests: 10,
    date: '2026-12-19',
    addonIds: ['floating-pool'],
    cateringItems: [],
  });
  assert.equal(q4hPool.canSubmit, true);
  assert.equal(q4hPool.addonsTotal, 0);
  assert.deepEqual(q4hPool.includedItems, ['Inflatable Floating Pool (14×14ft)']);

  const q6hSlide = calculateCharterQuote({
    vesselId: '105ft-dominator-senay',
    duration: '6h',
    guests: 10,
    date: '2026-12-19',
    addonIds: ['waterslide', 'floating-pool'],
    cateringItems: [],
  });
  assert.equal(q6hSlide.canSubmit, true);
  assert.equal(q6hSlide.addonsTotal, 800);
});

test('7. Multi-Day defaults end date to start + 1 day, rejects end <= start, and computes valid summary', () => {
  assert.equal(getDefaultMultiDayEnd('2026-12-12'), '2026-12-13');

  const invalid = calculateCharterQuote({
    vesselId: '105ft-dominator-senay',
    duration: 'multiDay',
    date: '2026-12-12',
    endDate: '2026-12-11',
    guests: 10,
    addonIds: [],
    cateringItems: [],
  });
  assert.equal(invalid.canSubmit, false);
  assert.ok(invalid.violations.some((v) => v.type === 'multiday_invalid_dates'));

  const valid = calculateCharterQuote({
    vesselId: '105ft-dominator-senay',
    duration: 'multiDay',
    date: '2026-12-12',
    endDate: '2026-12-14',
    guests: 10,
    addonIds: [],
    cateringItems: [],
  });
  assert.equal(valid.canSubmit, true);
  assert.equal(valid.multiDayCount, 2);
  assert.equal(valid.baseCost, 20500);
});

test('8. Catering enforces minimum 2 platters and 36h advance lead time', () => {
  const now = new Date('2026-12-10T10:00:00');
  const onePlatterTooSoon = calculateCharterQuote(
    {
      vesselId: '80ft-azimut',
      duration: '4h',
      date: '2026-12-11',
      startTime: '10:30', // ~24.5h ahead
      guests: 8,
      addonIds: [],
      cateringItems: [{ id: 'cat-cuban', sizeId: 'sm', qty: 1 }],
    },
    now
  );
  assert.equal(onePlatterTooSoon.canSubmit, false);
  assert.ok(onePlatterTooSoon.violations.some((v) => v.type === 'catering_min_platters'));
  assert.ok(onePlatterTooSoon.violations.some((v) => v.type === 'catering_lead_time'));

  const twoPlattersValid = calculateCharterQuote(
    {
      vesselId: '80ft-azimut',
      duration: '4h',
      date: '2026-12-13',
      startTime: '10:30', // ~72.5h ahead
      guests: 8,
      addonIds: [],
      cateringItems: [{ id: 'cat-cuban', sizeId: 'sm', qty: 2 }],
    },
    now
  );
  assert.equal(twoPlattersValid.canSubmit, true);
  assert.equal(twoPlattersValid.cateringTotal, 160);
});

test('9. Filesystem asset integrity: every image referenced in catalog.js and index.html exists under public/ with >0 bytes', () => {
  const refs = new Set([
    '/favicon.ico',
    '/icon.png',
    '/apple-icon.png',
    '/og-image.png',
    '/media/brand/OneMarineLogo.png',
    '/media/hero/hero-video.mp4',
    '/media/hero/hero-poster.jpg',
    '/media/hero/hero-video-mobile.mp4',
    '/media/hero/hero-poster-mobile.jpg',
  ]);
  for (const v of FLEET) {
    refs.add(v.img);
    for (const p of v.photos) refs.add(p);
  }
  for (const a of ADDONS) {
    refs.add(a.img);
    if (a.gallery) for (const g of a.gallery) refs.add(g);
  }
  for (const c of CATERING_PLATTERS) refs.add(c.img);
  for (const m of MARINAS) refs.add(m.img);

  for (const rel of refs) {
    const fullPath = path.join(PUBLIC_DIR, rel.replace(/^\//, ''));
    assert.ok(fs.existsSync(fullPath), `Missing asset: ${fullPath}`);
    const stat = fs.statSync(fullPath);
    assert.ok(stat.size > 0, `Empty asset (0 bytes): ${fullPath}`);
  }
});

test('10. All 6 occasion landing pages have bilingual EN/ES copy, valid fleet/addon IDs, assets & HTML shells', () => {
  assert.equal(LANDING_PAGE_ORDER.length, 6);
  const fleetIds = new Set(FLEET.map((v) => v.id));
  const addonIds = new Set(ADDONS.map((a) => a.id));

  for (const slug of LANDING_PAGE_ORDER) {
    const page = LANDING_PAGES[slug];
    assert.ok(page, `Missing landing page config: ${slug}`);
    assert.ok(page.en?.titleHtml && page.es?.titleHtml, `Missing EN/ES titleHtml on ${slug}`);
    assert.ok(page.en.pillars.length >= 4 && page.es.pillars.length >= 4, `Missing 4+ pillars on ${slug}`);
    assert.ok(page.en.itinerary.length >= 4 && page.es.itinerary.length >= 4, `Missing 4+ itinerary steps on ${slug}`);
    assert.ok(page.en.faqs.length >= 3 && page.es.faqs.length >= 3, `Missing 3+ FAQs on ${slug}`);

    for (const fid of page.fleetIds) {
      assert.ok(fleetIds.has(fid), `Invalid fleet ID ${fid} in ${slug}`);
    }
    for (const aid of page.addonIds) {
      assert.ok(addonIds.has(aid), `Invalid addon ID ${aid} in ${slug}`);
    }

    const heroFile = path.join(PUBLIC_DIR, page.heroImg.replace(/^\//, ''));
    assert.ok(fs.existsSync(heroFile), `Missing landing heroImg: ${heroFile}`);

    const htmlFile = path.join(ROOT_DIR, `${slug}.html`);
    assert.ok(fs.existsSync(htmlFile), `Missing landing HTML shell: ${htmlFile}`);
  }
});

test('11. Reviews section data, post-charter link builder & HTML tools are valid', () => {
  assert.equal(REVIEW_STATS.rating, '5.0');
  assert.equal(CREDENTIALS.length, 4);
  assert.ok(REVIEWS.length >= 1);
  assert.ok(REVIEWS.every((r) => r.verifiedGoogle === true), 'Only verified Google reviews allowed');
  const featured = REVIEWS.find((r) => r.featured);
  assert.ok(featured && featured.author === 'Natalia Guzman', 'Featured Natalia Guzman review missing');
  assert.equal(OCCASION_HIGHLIGHTS.length, 4);
  for (const h of OCCASION_HIGHLIGHTS) {
    assert.ok(fs.existsSync(path.join(ROOT_DIR, h.href)), `Missing highlight target: ${h.href}`);
  }

  const url = buildGuestReviewUrl({
    origin: 'https://herk88.github.io',
    basePath: '/one-marine-miami-staging/',
    guest: 'Sofia Perez',
    yacht: '65FT Azimut Lchaim',
    occasion: 'Birthday Charter',
    lang: 'es',
  });
  assert.ok(url.startsWith('https://herk88.github.io/one-marine-miami-staging/review.html?'));
  assert.ok(url.includes('guest=Sofia+Perez') || url.includes('guest=Sofia%20Perez'));
  assert.ok(url.includes('lang=es'));

  const msgEn = buildReviewRequestMessage({ guest: 'Alex', yacht: '80FT Azimut', lang: 'en', reviewUrl: url });
  const msgEs = buildReviewRequestMessage({ guest: 'Alex', yacht: '80FT Azimut', lang: 'es', reviewUrl: url });
  assert.ok(msgEn.includes('Alex') && msgEn.includes(url));
  assert.ok(msgEs.includes('Gracias') && msgEs.includes(url));

  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'review.html')));
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'review-request.html')));
});

test('12. CRM client helpers, 3 [TEST] scenarios & Apps Script files are valid', () => {
  assert.equal(PIPELINE_STATUSES.length, 7);
  assert.equal(DEFAULT_TEST_SCENARIOS.length, 3);
  for (const s of DEFAULT_TEST_SCENARIOS) {
    assert.ok(s.name.includes('[TEST]') && s.notes.includes('[TEST'), `Missing [TEST] tag on ${s.leadId}`);
    assert.ok(PIPELINE_STATUSES.includes(s.status), `Invalid status on ${s.leadId}`);
  }

  assert.equal(normalizeCrmEndpoint(' https://script.google.com/macros/s/ABC/exec '), 'https://script.google.com/macros/s/ABC/exec');
  assert.equal(normalizeCrmEndpoint('http://insecure.example.com'), '');
  assert.equal(sanitizeForSheetCell('+1 305 555 0199'), "'+1 305 555 0199");
  assert.equal(sanitizeForSheetCell('=SUM(A1)'), "'=SUM(A1)");
  assert.equal(sanitizeForSheetCell('305-555-0199'), '305-555-0199');

  const lead = buildLeadPayload({
    formName: 'charter-request',
    sourcePage: 'birthdays.html',
    vessel: '65FT Azimut Lchaim',
    estimatedTotal: '$3,850',
    name: '[TEST] Alex Rivera',
    guests: '10',
  });
  assert.equal(lead.kind, 'lead');
  assert.equal(lead.estimatedTotal, 3850);
  assert.equal(lead.isTest, true);
  assert.ok(lead.leadId.startsWith('OMM-'));

  const events = [
    buildEventPayload({ eventType: 'page_view', page: 'home' }),
    buildEventPayload({ eventType: 'page_view', page: 'birthdays' }),
    buildEventPayload({ eventType: 'vessel_preview', page: 'home', vessel: '80FT Azimut' }),
    buildEventPayload({ eventType: 'cart_drawer_open', page: 'home' }),
    buildEventPayload({ eventType: 'whatsapp_click', page: 'home' }),
  ];
  const metrics = computeFunnelMetrics(events, DEFAULT_TEST_SCENARIOS);
  assert.equal(metrics.pageViews, 2);
  assert.equal(metrics.vesselInteractions, 1);
  assert.equal(metrics.builderStarts, 1);
  assert.equal(metrics.whatsappClicks, 1);
  assert.equal(metrics.leadsCount, 3);
  assert.equal(metrics.pipelineValue, 3850 + 8950 + 1349);

  const fb = buildFeedbackPayload({ rating: 3, guest: 'Sam', message: 'AC needed check' });
  assert.equal(fb.kind, 'feedback');
  assert.equal(fb.rating, 3);

  const codeGs = fs.readFileSync(path.join(ROOT_DIR, 'apps-script/Code.gs'), 'utf8');
  assert.ok(codeGs.includes('function setupSheets()'));
  assert.ok(codeGs.includes('function doPost('));
  assert.ok(codeGs.includes('function doGet('));
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'apps-script/SETUP-GUIDE.md')));
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'crm.html')));
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'src/crmEntry.js')));
});

test('13. Multi-page Vite config & CRM tracking wiring across all entry modules', () => {
  const viteCfg = fs.readFileSync(path.join(ROOT_DIR, 'vite.config.js'), 'utf8');
  for (const htmlFile of [
    'index.html',
    'birthdays.html',
    'bachelorettes.html',
    'sandbar-trips.html',
    'corporate-events.html',
    'proposals.html',
    'yacht-management.html',
    'review.html',
    'review-request.html',
    'crm.html',
  ]) {
    assert.ok(viteCfg.includes(htmlFile), `vite.config.js missing entry: ${htmlFile}`);
  }

  for (const entry of ['src/main.js', 'src/landingPageEntry.js', 'src/reviewPageEntry.js']) {
    const src = fs.readFileSync(path.join(ROOT_DIR, entry), 'utf8');
    assert.ok(src.includes('crmClient.js'), `${entry} does not import crmClient.js`);
    assert.ok(src.includes('installGlobalClickTracking'), `${entry} does not wire installGlobalClickTracking`);
  }
});

test('14. First-Charter 10% and small-group 10% never stack — better single % wins, weekday still applies', () => {
  // Sea Ray Mon 2026-12-14, 4 guests: base 1499, weekday -100,
  // small-group 10% of base = 150. First-charter candidate would be
  // 10% of (1399-150)=125 < 150, so small-group wins, first-charter 0.
  const q = calculateCharterQuote({
    vesselId: '50ft-sea-ray', duration: '4h', guests: 4,
    date: '2026-12-14', startTime: '10:30',
    addonIds: [], cateringItems: [], firstCharterDiscount: true,
  });
  assert.equal(q.weekdayDiscount, 100);
  assert.equal(q.smallGroupDiscount, 150);
  assert.equal(q.firstCharterDiscount, 0);
  assert.equal(q.finalTotal, 1499 - 100 - 150);

  // With a $600 Seabob added, first-charter (10% of 1999 = 200) beats
  // small-group (150): small-group drops to 0, only one % applies.
  const q2 = calculateCharterQuote({
    vesselId: '50ft-sea-ray', duration: '4h', guests: 4,
    date: '2026-12-14', startTime: '10:30',
    addonIds: ['seabob'], cateringItems: [], firstCharterDiscount: true,
  });
  assert.equal(q2.smallGroupDiscount, 0);
  assert.equal(q2.firstCharterDiscount, 200);
  assert.equal(q2.finalTotal, 1499 - 100 + 600 - 200);

  // Non-Sea-Ray yacht: first-charter still works on its own.
  const q3 = calculateCharterQuote({
    vesselId: '80ft-azimut', duration: '4h', guests: 8,
    date: '2026-12-14', startTime: '10:30',
    addonIds: [], cateringItems: [], firstCharterDiscount: true,
  });
  assert.equal(q3.smallGroupDiscount, 0);
  assert.equal(q3.firstCharterDiscount, 270); // 10% of (2800-100)
  assert.equal(q3.finalTotal, 2430);
});

test('15. Fleet sort honesty: price sorts strictly ordered, flagship last on Low-to-High', () => {
  const asc = filterFleet(FLEET, { sort: 'price-asc' });
  for (let i = 1; i < asc.length; i++) assert.ok(asc[i].price >= asc[i - 1].price);
  assert.equal(asc[asc.length - 1].id, '105ft-dominator-senay');
  const desc = filterFleet(FLEET, { sort: 'price-desc' });
  for (let i = 1; i < desc.length; i++) assert.ok(desc[i].price <= desc[i - 1].price);
  assert.equal(desc[0].id, '105ft-dominator-senay');
  const featured = filterFleet(FLEET, { sort: 'featured' });
  assert.equal(featured.length, 9);
});
