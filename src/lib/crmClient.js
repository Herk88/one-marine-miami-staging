export const DEFAULT_CRM_ENDPOINT =
  'https://script.google.com/macros/s/AKfycbwgtQJP6qHy_kkJpXGqZCUs0fqSgF4kWj0hmrB8OyL5y1BItuYdBazZBUCPzuwEcgPZ/exec';

export const PIPELINE_STATUSES = [
  'New Lead',
  'Quoted',
  'Deposit Sent',
  'Confirmed',
  'Completed',
  'Review Sent',
  'Lost',
];

export const STORAGE_KEYS = {
  endpoint: 'omm_crm_endpoint_v1',
  leads: 'omm_crm_leads_v1',
  events: 'omm_crm_events_v1',
  feedback: 'omm_crm_feedback_v1',
  session: 'omm_sid_v1',
};

export const DEFAULT_TEST_SCENARIOS = [
  {
    kind: 'lead',
    leadId: 'OMM-TEST-001',
    timestamp: '2026-12-10T15:30:00.000Z',
    status: 'New Lead',
    sourcePage: 'birthdays.html',
    formName: 'charter-request',
    occasion: 'Birthday Charter',
    name: '[TEST] Sofia Martinez',
    phone: '+1 305 555 0141',
    email: 'test.sofia@example.com',
    vessel: '65FT Azimut Lchaim',
    marina: 'Miami Beach Marina',
    duration: '6h',
    date: '2026-12-19',
    endDate: '',
    startTime: '14:00',
    guests: 11,
    addons: 'Floating Pool, DJ & Sound',
    catering: '2x Charcuterie Board',
    estimatedTotal: 3850,
    notes: '[TEST SCENARIO] 30th birthday sunset cruise — wants champagne ice setup.',
    language: 'en',
    isTest: true,
  },
  {
    kind: 'lead',
    leadId: 'OMM-TEST-002',
    timestamp: '2026-12-09T18:15:00.000Z',
    status: 'Quoted',
    sourcePage: 'corporate-events.html',
    formName: 'landing-page-inquiry',
    occasion: 'Corporate Event',
    name: '[TEST] Marcus Chen',
    phone: '+1 305 555 0188',
    email: 'test.marcus@example.com',
    vessel: '105FT Dominator Senay',
    marina: 'Miami Beach Marina',
    duration: '8h',
    date: '2026-12-22',
    endDate: '',
    startTime: '11:00',
    guests: 13,
    addons: 'Mercedes Sprinter Transfer, Water Slide ($800)',
    catering: '3x Shrimp Cocktail Platter',
    estimatedTotal: 8950,
    notes: '[TEST SCENARIO] Client entertainment charter — requested corporate wire invoice.',
    language: 'en',
    isTest: true,
  },
  {
    kind: 'lead',
    leadId: 'OMM-TEST-003',
    timestamp: '2026-12-07T22:00:00.000Z',
    status: 'Completed',
    sourcePage: 'proposals.html',
    formName: 'charter-request',
    occasion: 'Sunset Proposal',
    name: '[TEST] Elena & David Rossi',
    phone: '+1 786 555 0194',
    email: 'test.rossi@example.com',
    vessel: '50FT Sea Ray',
    marina: 'Sea Isle Marina',
    duration: '4h',
    date: '2026-12-06',
    endDate: '',
    startTime: '15:30',
    guests: 2,
    addons: 'Live Saxophone, Luxury Decor (10% Small-Group Applied)',
    catering: 'None',
    estimatedTotal: 1349,
    notes: '[TEST SCENARIO] Golden-hour proposal charter completed — ready for review request.',
    language: 'es',
    isTest: true,
  },
];

export function normalizeCrmEndpoint(raw) {
  const val = String(raw || '').trim();
  if (!val) return '';
  if (val.startsWith('https://script.google.com/macros/s/') || val.startsWith('https://')) {
    return val;
  }
  return '';
}

export function sanitizeForSheetCell(val) {
  const str = String(val ?? '');
  return /^[=+\-@]/.test(str) ? `'${str}` : str;
}

function parseAmount(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  const num = Number(String(raw ?? '').replace(/[^\d.-]/g, ''));
  return Number.isFinite(num) ? num : 0;
}

export function buildLeadPayload({
  formName = 'charter-request',
  sourcePage = 'index.html',
  vessel = '',
  marina = '',
  duration = '',
  date = '',
  endDate = '',
  startTime = '',
  guests = '',
  addons = '',
  catering = '',
  estimatedTotal = 0,
  name = '',
  email = '',
  phone = '',
  notes = '',
  occasion = '',
  language = 'en',
  status = 'New Lead',
} = {}) {
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const ts = Date.now().toString(36).toUpperCase();
  return {
    kind: 'lead',
    leadId: `OMM-${ts}-${rand}`,
    timestamp: new Date().toISOString(),
    status: PIPELINE_STATUSES.includes(status) ? status : 'New Lead',
    formName: String(formName || ''),
    sourcePage: String(sourcePage || 'index.html'),
    occasion: String(occasion || ''),
    name: String(name || '').trim(),
    phone: String(phone || '').trim(),
    email: String(email || '').trim(),
    vessel: String(vessel || ''),
    marina: String(marina || ''),
    duration: String(duration || ''),
    date: String(date || ''),
    endDate: String(endDate || ''),
    startTime: String(startTime || ''),
    guests: Number(guests) || 0,
    addons: String(addons || ''),
    catering: String(catering || ''),
    estimatedTotal: parseAmount(estimatedTotal),
    notes: String(notes || '').trim(),
    language: language === 'es' ? 'es' : 'en',
    isTest: String(name || '').includes('[TEST]') || String(notes || '').includes('[TEST]'),
  };
}

export function buildEventPayload({
  eventType = 'page_view',
  page = 'home',
  vessel = '',
  label = '',
  language = 'en',
  meta = '',
  sessionId = '',
} = {}) {
  return {
    kind: 'event',
    timestamp: new Date().toISOString(),
    sessionId: String(sessionId || ''),
    eventType: String(eventType || 'click'),
    page: String(page || 'home'),
    vessel: String(vessel || ''),
    label: String(label || ''),
    language: language === 'es' ? 'es' : 'en',
    meta: typeof meta === 'string' ? meta : JSON.stringify(meta || ''),
  };
}

export function buildFeedbackPayload({
  rating = 5,
  guest = '',
  yacht = '',
  occasion = '',
  email = '',
  phone = '',
  message = '',
  language = 'en',
} = {}) {
  return {
    kind: 'feedback',
    timestamp: new Date().toISOString(),
    rating: Number(rating) || 0,
    status: 'Open',
    guest: String(guest || '').trim(),
    yacht: String(yacht || '').trim(),
    occasion: String(occasion || '').trim(),
    email: String(email || '').trim(),
    phone: String(phone || '').trim(),
    message: String(message || '').trim(),
    language: language === 'es' ? 'es' : 'en',
  };
}

export function computeFunnelMetrics(events = [], leads = []) {
  let pageViews = 0;
  let vesselInteractions = 0;
  let builderStarts = 0;
  let whatsappClicks = 0;
  let phoneClicks = 0;
  let googleReviewClicks = 0;

  for (const ev of events) {
    const t = ev?.eventType || '';
    if (t === 'page_view') pageViews += 1;
    else if (t === 'vessel_preview' || t === 'vessel_gallery_open') vesselInteractions += 1;
    else if (t === 'vessel_customize' || t === 'cart_drawer_open' || t === 'quick_finder_search') builderStarts += 1;
    else if (t === 'whatsapp_click') whatsappClicks += 1;
    else if (t === 'phone_click') phoneClicks += 1;
    else if (t === 'google_review_click') googleReviewClicks += 1;
  }

  const leadsCount = leads.length;
  const pipelineValue = leads.reduce((sum, l) => sum + parseAmount(l?.estimatedTotal), 0);
  const conversionRate = pageViews > 0 ? Math.min(100, Number(((leadsCount / pageViews) * 100).toFixed(1))) : 0;

  return {
    pageViews,
    vesselInteractions,
    builderStarts,
    whatsappClicks,
    phoneClicks,
    googleReviewClicks,
    leadsCount,
    pipelineValue,
    conversionRate,
  };
}

function safeReadJson(key, fallback = []) {
  if (typeof window === 'undefined' || !window.localStorage) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key, value) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage limits
  }
}

function getOrCreateSessionId() {
  if (typeof window === 'undefined' || !window.sessionStorage) return 'srv-session';
  try {
    let sid = window.sessionStorage.getItem(STORAGE_KEYS.session);
    if (!sid) {
      sid = `SID-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      window.sessionStorage.setItem(STORAGE_KEYS.session, sid);
    }
    return sid;
  } catch {
    return 'browser-session';
  }
}

export function getCrmEndpoint() {
  if (typeof window === 'undefined') return normalizeCrmEndpoint(DEFAULT_CRM_ENDPOINT);
  try {
    const q = new URLSearchParams(window.location.search).get('crm');
    const cleanQ = normalizeCrmEndpoint(q);
    if (cleanQ) {
      window.localStorage?.setItem(STORAGE_KEYS.endpoint, cleanQ);
      return cleanQ;
    }
    const stored = normalizeCrmEndpoint(window.localStorage?.getItem(STORAGE_KEYS.endpoint));
    return stored || normalizeCrmEndpoint(DEFAULT_CRM_ENDPOINT);
  } catch {
    return normalizeCrmEndpoint(DEFAULT_CRM_ENDPOINT);
  }
}

export function saveCrmEndpoint(url) {
  const normalized = normalizeCrmEndpoint(url);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      if (normalized) window.localStorage.setItem(STORAGE_KEYS.endpoint, normalized);
      else window.localStorage.removeItem(STORAGE_KEYS.endpoint);
    } catch {
      // Ignore storage error
    }
  }
  return normalized;
}

export async function sendToAppsScript(payload, { useBeacon = false } = {}) {
  const endpoint = getCrmEndpoint();
  if (!endpoint || typeof window === 'undefined') return false;
  const wirePayload =
    payload && typeof payload === 'object'
      ? {
          ...payload,
          ...(payload.phone !== undefined ? { phone: sanitizeForSheetCell(payload.phone) } : {}),
          ...(payload.name !== undefined ? { name: sanitizeForSheetCell(payload.name) } : {}),
          ...(payload.notes !== undefined ? { notes: sanitizeForSheetCell(payload.notes) } : {}),
          ...(payload.message !== undefined ? { message: sanitizeForSheetCell(payload.message) } : {}),
          ...(payload.guest !== undefined ? { guest: sanitizeForSheetCell(payload.guest) } : {}),
        }
      : payload;
  const serialized = JSON.stringify(wirePayload);
  try {
    if (useBeacon && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([serialized], { type: 'text/plain;charset=utf-8' });
      if (navigator.sendBeacon(endpoint, blob)) return true;
    }
    await fetch(endpoint, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: serialized,
      keepalive: true,
    });
    return true;
  } catch {
    return false;
  }
}

export function trackCrmEvent(eventType, details = {}, opts = {}) {
  const payload = buildEventPayload({
    eventType,
    sessionId: getOrCreateSessionId(),
    page: details.page || (typeof document !== 'undefined' ? document.body?.dataset?.page || 'home' : 'home'),
    vessel: details.vessel || '',
    label: details.label || '',
    language: details.language || (typeof document !== 'undefined' ? document.documentElement?.lang || 'en' : 'en'),
    meta: details.meta || '',
  });
  const list = safeReadJson(STORAGE_KEYS.events, []);
  safeWriteJson(STORAGE_KEYS.events, [payload, ...list].slice(0, 500));
  void sendToAppsScript(payload, { useBeacon: Boolean(opts.useBeacon) });
  return payload;
}

export async function submitCrmLead(data) {
  const lead = buildLeadPayload(data);
  const existing = safeReadJson(STORAGE_KEYS.leads, []);
  safeWriteJson(STORAGE_KEYS.leads, [lead, ...existing].slice(0, 200));
  trackCrmEvent('lead_submitted', {
    page: lead.sourcePage,
    vessel: lead.vessel,
    label: lead.formName,
    language: lead.language,
  });
  const posted = await sendToAppsScript(lead);
  let confirmed = false;
  if (posted) {
    try {
      const remote = await fetchRemoteCrmData();
      confirmed = Array.isArray(remote?.leads) && remote.leads.some((l) => l.leadId === lead.leadId);
    } catch {
      confirmed = false;
    }
  }
  return { lead, confirmed };
}

export async function submitCrmFeedback(data) {
  const fb = buildFeedbackPayload(data);
  const existing = safeReadJson(STORAGE_KEYS.feedback, []);
  safeWriteJson(STORAGE_KEYS.feedback, [fb, ...existing].slice(0, 200));
  trackCrmEvent('feedback_submitted', {
    page: 'review',
    vessel: fb.yacht,
    label: `${fb.rating} stars`,
    language: fb.language,
  });
  await sendToAppsScript(fb);
  return fb;
}

let trackingInstalled = false;
export function installGlobalClickTracking(pageName = 'home') {
  if (typeof document === 'undefined' || trackingInstalled) return;
  trackingInstalled = true;

  trackCrmEvent('page_view', {
    page: pageName,
    label: document.title || pageName,
    language: document.documentElement?.lang || 'en',
  });

  document.addEventListener('click', (e) => {
    const link = e.target?.closest?.('a');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    const lang = document.documentElement?.lang || 'en';

    if (href.includes('wa.me')) {
      trackCrmEvent('whatsapp_click', { page: pageName, label: href.slice(0, 80), language: lang }, { useBeacon: true });
    } else if (href.startsWith('tel:')) {
      trackCrmEvent('phone_click', { page: pageName, label: href, language: lang }, { useBeacon: true });
    } else if (href.includes('google.com/maps')) {
      trackCrmEvent('google_review_click', { page: pageName, label: 'Google Reviews', language: lang }, { useBeacon: true });
    } else if (href.endsWith('.html') || href.includes('.html?')) {
      trackCrmEvent('landing_page_click', { page: pageName, label: href, language: lang }, { useBeacon: true });
    }
  });
}

export function getLocalCrmSnapshot({ includeTestScenarios = true } = {}) {
  const storedLeads = safeReadJson(STORAGE_KEYS.leads, []);
  const seenIds = new Set(storedLeads.map((l) => l.leadId));
  const leads = includeTestScenarios
    ? [...storedLeads, ...DEFAULT_TEST_SCENARIOS.filter((d) => !seenIds.has(d.leadId))]
    : storedLeads;

  const events = safeReadJson(STORAGE_KEYS.events, []);
  const feedback = safeReadJson(STORAGE_KEYS.feedback, []);
  return {
    endpoint: getCrmEndpoint(),
    leads,
    events,
    feedback,
  };
}

export async function updateLocalLeadStatus(leadId, newStatus) {
  if (!PIPELINE_STATUSES.includes(newStatus)) return false;
  const storedLeads = safeReadJson(STORAGE_KEYS.leads, []);
  const idx = storedLeads.findIndex((l) => l.leadId === leadId);
  if (idx >= 0) {
    storedLeads[idx] = { ...storedLeads[idx], status: newStatus };
    safeWriteJson(STORAGE_KEYS.leads, storedLeads);
  } else {
    const testMatch = DEFAULT_TEST_SCENARIOS.find((d) => d.leadId === leadId);
    if (testMatch) {
      safeWriteJson(STORAGE_KEYS.leads, [{ ...testMatch, status: newStatus }, ...storedLeads]);
    }
  }
  await sendToAppsScript({ kind: 'status_update', leadId, status: newStatus });
  return true;
}

export async function fetchRemoteCrmData(customEndpoint) {
  const endpoint = normalizeCrmEndpoint(customEndpoint || getCrmEndpoint());
  if (!endpoint) throw new Error('Missing valid Google Apps Script /exec endpoint');
  const sep = endpoint.includes('?') ? '&' : '?';
  const res = await fetch(`${endpoint}${sep}action=snapshot`, { method: 'GET' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
