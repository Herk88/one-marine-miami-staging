import './styles/main.css';
import { createIcons, icons } from 'lucide';
import {
  PIPELINE_STATUSES,
  getCrmEndpoint,
  saveCrmEndpoint,
  getLocalCrmSnapshot,
  submitCrmLead,
  updateLocalLeadStatus,
  fetchRemoteCrmData,
  computeFunnelMetrics,
} from './lib/crmClient.js';

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatSheetDate(raw) {
  const val = String(raw || '').trim();
  if (!val) return 'Flexible';
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
  const d = new Date(val);
  if (!Number.isNaN(d.getTime()) && val.includes('T')) {
    return d.toISOString().slice(0, 10);
  }
  return val;
}

function formatSheetTime(raw) {
  const val = String(raw || '').trim();
  if (!val) return '';
  if (/^\d{1,2}:\d{2}(\s?[AP]M)?$/i.test(val)) return val;
  const d = new Date(val);
  if (!Number.isNaN(d.getTime()) && val.includes('T')) {
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }
  return val;
}

function initCrmDashboard() {
  const app = document.getElementById('crm-app');
  if (!app) return;

  let statusFilter = 'ALL';
  let includeTest = true;
  let remoteState = null;
  let syncNotice = '';

  const buildReviewRequestHref = (lead) => {
    const params = new URLSearchParams();
    if (lead.name) params.set('guest', String(lead.name).replace('[TEST] ', ''));
    if (lead.vessel) params.set('yacht', lead.vessel);
    if (lead.phone) params.set('phone', lead.phone);
    if (lead.email) params.set('email', lead.email);
    if (lead.occasion) params.set('occasion', lead.occasion);
    if (lead.language) params.set('lang', lead.language);
    return `./review-request.html?${params.toString()}`;
  };

  const getActiveData = () => {
    const local = getLocalCrmSnapshot({ includeTestScenarios: includeTest });
    if (remoteState && Array.isArray(remoteState.leads)) {
      const filteredLeads = includeTest
        ? remoteState.leads
        : remoteState.leads.filter((l) => !l.isTest && !String(l.name || '').includes('[TEST]'));
      return {
        endpoint: local.endpoint,
        connected: Boolean(local.endpoint),
        leads: filteredLeads,
        events: remoteState.events || local.events,
        feedback: remoteState.feedback || local.feedback,
      };
    }
    return {
      endpoint: local.endpoint,
      connected: Boolean(local.endpoint),
      leads: local.leads,
      events: local.events,
      feedback: local.feedback,
    };
  };

  const render = () => {
    const data = getActiveData();
    const visibleLeads =
      statusFilter === 'ALL' ? data.leads : data.leads.filter((l) => l.status === statusFilter);
    const metrics = computeFunnelMetrics(data.events, data.leads);

    const maxFunnel = Math.max(
      1,
      metrics.pageViews,
      metrics.vesselInteractions,
      metrics.builderStarts,
      metrics.whatsappClicks + metrics.phoneClicks,
      metrics.leadsCount
    );
    const pct = (val) => Math.max(val > 0 ? 6 : 0, Math.round((val / maxFunnel) * 100));

    app.innerHTML = `
      <div class="min-h-screen bg-[#F0EEE9] text-[#1C1917] pb-16">
        <!-- Pantone Cloud Dancer Sticky Top Bar -->
        <header class="sticky top-0 z-40 bg-[#F0EEE9]/95 backdrop-blur-xl border-b border-[#E5E0D8]">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
            <div class="flex items-center gap-3">
              <img src="/media/brand/OneMarineLogo.png" alt="One Marine Miami" class="h-9 w-auto object-contain" />
              <div>
                <div class="text-[10px] uppercase tracking-[0.24em] text-[#B5894C] font-semibold">Pantone Cloud Dancer · Workspace</div>
                <h1 class="font-luxury text-2xl sm:text-3xl text-[#1C1917] leading-none">One Marine CRM</h1>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2 text-xs">
              <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${
                data.connected
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-[#FFFFFF] border-[#E5E0D8] text-[#6E6259]'
              } font-medium">
                <span class="w-2 h-2 rounded-full ${data.connected ? 'bg-emerald-500' : 'bg-[#D8A96B]'}"></span>
                <span>${data.connected ? 'Google Sheet Connected' : 'Local Demo Mode'}</span>
              </span>
              <a href="./review-request.html" class="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FFFFFF] border border-[#E5E0D8] text-[#1C1917] hover:border-[#B5894C] font-medium transition-colors">
                <i data-lucide="star" class="w-3.5 h-3.5 text-[#B5894C]"></i>
                <span>Review Requests</span>
              </a>
              <a href="./index.html" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1C1917] text-[#FAF3E8] hover:bg-[#3A302A] font-semibold transition-colors">
                <span>Live Site</span>
                <i data-lucide="arrow-up-right" class="w-3.5 h-3.5"></i>
              </a>
            </div>
          </div>
        </header>

        <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 space-y-7">
          <!-- Google Sheets + Apps Script Connector Bar -->
          <section class="bg-[#FFFFFF] border border-[#E5E0D8] rounded-3xl p-5 sm:p-6 shadow-sm space-y-3">
            <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div class="text-[11px] uppercase tracking-[0.22em] text-[#B5894C] font-semibold">Google Sheets + Apps Script CRM Backend</div>
                <p class="text-xs text-[#6E6259] mt-0.5">Paste your deployed Apps Script Web App <code class="px-1.5 py-0.5 bg-[#F0EEE9] rounded">/exec</code> URL from <strong class="text-[#1C1917]">One Marine CRM — Master Sheet</strong> to sync live leads &amp; funnel clicks across devices.</p>
              </div>
              <div class="flex flex-wrap gap-2">
                <button id="crm-sync-btn" type="button" class="px-3.5 py-2 rounded-xl bg-[#F0EEE9] border border-[#E5E0D8] hover:border-[#B5894C] text-xs font-semibold text-[#1C1917] inline-flex items-center gap-1.5">
                  <i data-lucide="refresh-cw" class="w-3.5 h-3.5 text-[#B5894C]"></i>
                  <span>Sync Sheet</span>
                </button>
                <button id="crm-test-lead-btn" type="button" class="px-3.5 py-2 rounded-xl bg-[#F0EEE9] border border-[#E5E0D8] hover:border-[#B5894C] text-xs font-semibold text-[#1C1917] inline-flex items-center gap-1.5">
                  <i data-lucide="flask-conical" class="w-3.5 h-3.5 text-[#B5894C]"></i>
                  <span>Send Test Lead</span>
                </button>
                <button id="crm-export-csv" type="button" class="px-3.5 py-2 rounded-xl bg-[#1C1917] text-[#FAF3E8] hover:bg-[#3A302A] text-xs font-semibold inline-flex items-center gap-1.5">
                  <i data-lucide="download" class="w-3.5 h-3.5"></i>
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            <form id="crm-endpoint-form" class="flex flex-col sm:flex-row gap-2.5">
              <input
                id="crm-endpoint-input"
                type="url"
                value="${escapeHtml(data.endpoint)}"
                placeholder="https://script.google.com/macros/s/.../exec"
                class="flex-1 bg-[#F0EEE9] border border-[#E5E0D8] rounded-xl px-4 py-2.5 text-xs text-[#1C1917] placeholder-[#9C8772] focus:outline-none focus:border-[#B5894C]"
              />
              <button type="submit" class="px-5 py-2.5 rounded-xl bg-[#D8A96B] hover:bg-[#C69351] text-[#1C1917] text-xs font-semibold transition-colors whitespace-nowrap">
                Save &amp; Connect Sheet
              </button>
            </form>
            ${syncNotice ? `<p class="text-xs font-medium text-[#8C6239]">${escapeHtml(syncNotice)}</p>` : ''}
          </section>

          <!-- Top 6 KPI Strip -->
          <section class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div class="bg-[#FFFFFF] border border-[#E5E0D8] rounded-2xl p-4">
              <div class="text-[10px] uppercase tracking-[0.2em] text-[#6E6259]">Total Leads</div>
              <div class="font-luxury text-4xl text-[#1C1917] mt-1">${metrics.leadsCount}</div>
            </div>
            <div class="bg-[#FFFFFF] border border-[#E5E0D8] rounded-2xl p-4">
              <div class="text-[10px] uppercase tracking-[0.2em] text-[#6E6259]">Pipeline Value</div>
              <div class="font-luxury text-4xl text-[#8C6239] mt-1">$${metrics.pipelineValue.toLocaleString()}</div>
            </div>
            <div class="bg-[#FFFFFF] border border-[#E5E0D8] rounded-2xl p-4">
              <div class="text-[10px] uppercase tracking-[0.2em] text-[#6E6259]">Page Views</div>
              <div class="font-luxury text-4xl text-[#1C1917] mt-1">${metrics.pageViews}</div>
            </div>
            <div class="bg-[#FFFFFF] border border-[#E5E0D8] rounded-2xl p-4">
              <div class="text-[10px] uppercase tracking-[0.2em] text-[#6E6259]">Yacht Clicks</div>
              <div class="font-luxury text-4xl text-[#1C1917] mt-1">${metrics.vesselInteractions}</div>
            </div>
            <div class="bg-[#FFFFFF] border border-[#E5E0D8] rounded-2xl p-4">
              <div class="text-[10px] uppercase tracking-[0.2em] text-[#6E6259]">WhatsApp &amp; Calls</div>
              <div class="font-luxury text-4xl text-[#1C1917] mt-1">${metrics.whatsappClicks + metrics.phoneClicks}</div>
            </div>
            <div class="bg-[#FFFFFF] border border-[#E5E0D8] rounded-2xl p-4">
              <div class="text-[10px] uppercase tracking-[0.2em] text-[#6E6259]">Lead Conv. Rate</div>
              <div class="font-luxury text-4xl text-[#1C1917] mt-1">${metrics.conversionRate}%</div>
            </div>
          </section>

          <!-- Leads & Charter Pipeline Table -->
          <section class="bg-[#FFFFFF] border border-[#E5E0D8] rounded-3xl p-5 sm:p-7 shadow-sm space-y-5">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div class="text-[11px] uppercase tracking-[0.24em] text-[#B5894C] font-semibold">Sales &amp; Charter Pipeline</div>
                <h2 class="font-luxury text-3xl text-[#1C1917]">Active Leads &amp; Test Scenarios</h2>
              </div>

              <div class="flex flex-wrap items-center gap-2">
                <label class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F0EEE9] border border-[#E5E0D8] text-xs text-[#1C1917] cursor-pointer">
                  <input id="crm-toggle-test" type="checkbox" ${includeTest ? 'checked' : ''} class="accent-[#B5894C]" />
                  <span>Show [TEST] Scenarios (${data.leads.filter((l) => l.isTest).length})</span>
                </label>

                <select id="crm-status-filter" class="bg-[#F0EEE9] border border-[#E5E0D8] rounded-full px-3.5 py-1.5 text-xs font-medium text-[#1C1917]">
                  <option value="ALL" ${statusFilter === 'ALL' ? 'selected' : ''}>All Statuses (${data.leads.length})</option>
                  ${PIPELINE_STATUSES.map((s) => `<option value="${s}" ${statusFilter === s ? 'selected' : ''}>${s}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse min-w-[820px]">
                <thead>
                  <tr class="border-b border-[#E5E0D8] text-[10px] uppercase tracking-[0.18em] text-[#6E6259]">
                    <th class="py-3 pr-4">Guest &amp; Contact</th>
                    <th class="py-3 pr-4">Yacht &amp; Schedule</th>
                    <th class="py-3 pr-4">Source / Occasion</th>
                    <th class="py-3 pr-4">Est. Value</th>
                    <th class="py-3 pr-4">Pipeline Stage</th>
                    <th class="py-3 text-right">Quick Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#E5E0D8] text-xs">
                  ${
                    visibleLeads.length === 0
                      ? `<tr><td colspan="6" class="py-8 text-center text-[#6E6259] italic">No leads match this filter yet.</td></tr>`
                      : visibleLeads
                          .map((l) => {
                            const digits = String(l.phone || '').replace(/\D/g, '');
                            const waHref = digits
                              ? `https://wa.me/${digits}?text=${encodeURIComponent(`Hi ${String(l.name || '').replace('[TEST] ', '')}! Following up from One Marine Miami regarding your ${l.vessel || 'yacht charter'}.`)}`
                              : 'https://wa.me/16454005499';
                            return `
                              <tr class="hover:bg-[#FAF8F5]">
                                <td class="py-4 pr-4 align-top">
                                  <div class="flex items-center gap-1.5 font-semibold text-[#1C1917]">
                                    ${l.isTest ? '<span class="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 text-[9px] font-bold">TEST</span>' : ''}
                                    <span>${escapeHtml(l.name || 'Unnamed Lead')}</span>
                                  </div>
                                  <div class="text-[11px] text-[#6E6259] mt-0.5">${escapeHtml(l.phone && l.phone !== '#ERROR!' ? l.phone : '-')} · ${escapeHtml(l.email || '-')}</div>
                                  ${l.notes ? `<div class="text-[11px] text-[#8C6239] mt-1 max-w-[260px]">${escapeHtml(l.notes)}</div>` : ''}
                                </td>
                                <td class="py-4 pr-4 align-top">
                                  <div class="font-medium text-[#1C1917]">${escapeHtml(l.vessel || 'TBD')}</div>
                                  <div class="text-[11px] text-[#6E6259]">${escapeHtml(l.marina || 'Miami')} · ${escapeHtml(l.duration || '-')} · ${l.guests || '-'} guests</div>
                                  <div class="text-[11px] text-[#6E6259]">${escapeHtml(formatSheetDate(l.date))}${l.startTime ? ` · ${escapeHtml(formatSheetTime(l.startTime))}` : ''}</div>
                                </td>
                                <td class="py-4 pr-4 align-top">
                                  <span class="inline-block px-2.5 py-0.5 rounded-full bg-[#F0EEE9] border border-[#E5E0D8] text-[11px] text-[#1C1917]">${escapeHtml(l.occasion || l.formName || 'Charter')}</span>
                                  <div class="text-[10px] text-[#6E6259] mt-1">${escapeHtml(l.sourcePage || 'index.html')} (${(l.language || 'en').toUpperCase()})</div>
                                </td>
                                <td class="py-4 pr-4 align-top font-semibold text-[#1C1917]">
                                  $${Number(l.estimatedTotal || 0).toLocaleString()}
                                </td>
                                <td class="py-4 pr-4 align-top">
                                  <select data-lead-id="${escapeHtml(l.leadId)}" class="crm-stage-select bg-[#F0EEE9] border border-[#E5E0D8] rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#1C1917]">
                                    ${PIPELINE_STATUSES.map((s) => `<option value="${s}" ${l.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                                  </select>
                                </td>
                                <td class="py-4 text-right align-top">
                                  <div class="inline-flex flex-wrap justify-end gap-1.5">
                                    <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 rounded-lg bg-[#F0EEE9] border border-[#E5E0D8] hover:border-[#B5894C] text-[11px] font-medium text-[#1C1917]">WhatsApp</a>
                                    <a href="${buildReviewRequestHref(l)}" class="px-2.5 py-1.5 rounded-lg bg-[#D8A96B] hover:bg-[#C69351] text-[11px] font-semibold text-[#1C1917]">Request Review →</a>
                                  </div>
                                </td>
                              </tr>`;
                          })
                          .join('')
                  }
                </tbody>
              </table>
            </div>
          </section>

          <!-- Booking Funnel + Click Stream + Private Feedback -->
          <section class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <!-- Funnel Bars -->
            <div class="lg:col-span-5 bg-[#FFFFFF] border border-[#E5E0D8] rounded-3xl p-6 shadow-sm space-y-4">
              <div>
                <div class="text-[11px] uppercase tracking-[0.22em] text-[#B5894C] font-semibold">Conversion Tracking</div>
                <h3 class="font-luxury text-3xl text-[#1C1917]">Booking Funnel</h3>
              </div>
              <div class="space-y-3 text-xs">
                ${[
                  ['Page Views', metrics.pageViews],
                  ['Yacht Preview & Gallery Clicks', metrics.vesselInteractions],
                  ['Builder / Customize Opens', metrics.builderStarts],
                  ['WhatsApp & Phone Clicks', metrics.whatsappClicks + metrics.phoneClicks],
                  ['Submitted Leads', metrics.leadsCount],
                ]
                  .map(
                    ([label, count]) => `
                    <div class="space-y-1">
                      <div class="flex justify-between text-[#1C1917] font-medium">
                        <span>${label}</span>
                        <span>${count}</span>
                      </div>
                      <div class="h-2.5 rounded-full bg-[#F0EEE9] overflow-hidden">
                        <div class="h-full rounded-full bg-[#D8A96B]" style="width:${pct(count)}%"></div>
                      </div>
                    </div>`
                  )
                  .join('')}
              </div>
            </div>

            <!-- Live Click Event Stream -->
            <div class="lg:col-span-7 bg-[#FFFFFF] border border-[#E5E0D8] rounded-3xl p-6 shadow-sm space-y-4">
              <div class="flex items-center justify-between">
                <div>
                  <div class="text-[11px] uppercase tracking-[0.22em] text-[#B5894C] font-semibold">Telemetry Log</div>
                  <h3 class="font-luxury text-3xl text-[#1C1917]">Recent Clicks &amp; Funnel Events</h3>
                </div>
                <span class="text-xs text-[#6E6259]">${data.events.length} events</span>
              </div>
              <div class="max-h-64 overflow-y-auto divide-y divide-[#E5E0D8] text-xs">
                ${
                  data.events.length === 0
                    ? '<p class="py-6 text-center text-[#6E6259] italic">Interact with the main site, filters, WhatsApp, or landing pages to see live click events here.</p>'
                    : data.events
                        .slice(0, 25)
                        .map(
                          (ev) => `
                          <div class="py-2.5 flex items-center justify-between gap-3">
                            <div>
                              <span class="px-2 py-0.5 rounded bg-[#F0EEE9] border border-[#E5E0D8] font-semibold text-[10px] uppercase tracking-wider text-[#1C1917]">${escapeHtml(ev.eventType)}</span>
                              <span class="text-[#1C1917] ml-1.5">${escapeHtml(ev.vessel || ev.label || ev.page)}</span>
                            </div>
                            <span class="text-[11px] text-[#6E6259] shrink-0">${escapeHtml(ev.page)} · ${new Date(ev.timestamp).toLocaleTimeString()}</span>
                          </div>`
                        )
                        .join('')
                }
              </div>
            </div>
          </section>

          <!-- Post-Charter Feedback Log -->
          <section class="bg-[#FFFFFF] border border-[#E5E0D8] rounded-3xl p-6 shadow-sm space-y-3">
            <div class="flex items-center justify-between">
              <div>
                <div class="text-[11px] uppercase tracking-[0.22em] text-[#B5894C] font-semibold">Service Recovery Log</div>
                <h3 class="font-luxury text-2xl text-[#1C1917]">Private Post-Charter Feedback (1–3★)</h3>
              </div>
              <span class="text-xs text-[#6E6259]">${data.feedback.length} entries</span>
            </div>
            ${
              data.feedback.length === 0
                ? '<p class="text-xs text-[#6E6259] italic">No 1–3★ private escalations logged.</p>'
                : `<div class="divide-y divide-[#E5E0D8] text-xs">${data.feedback
                    .map(
                      (fb) => `
                      <div class="py-3 flex flex-wrap justify-between gap-3">
                        <div>
                          <strong class="text-[#1C1917]">${fb.rating}★ — ${escapeHtml(fb.guest || 'Guest')}</strong>
                          <span class="text-[#6E6259]">(${escapeHtml(fb.yacht || '-')})</span>
                          <p class="text-[#1C1917] mt-1">${escapeHtml(fb.message)}</p>
                        </div>
                        <div class="text-[11px] text-[#6E6259]">${escapeHtml(fb.email || '')} ${escapeHtml(fb.phone || '')}</div>
                      </div>`
                    )
                    .join('')}</div>`
            }
          </section>
        </main>
      </div>
    `;

    document.getElementById('crm-endpoint-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const raw = document.getElementById('crm-endpoint-input')?.value || '';
      const saved = saveCrmEndpoint(raw);
      if (!saved && raw.trim()) {
        syncNotice = 'Please enter a valid https://script.google.com/macros/s/.../exec URL.';
        render();
        return;
      }
      syncNotice = saved ? 'Google Sheet Apps Script URL saved! Syncing...' : 'Disconnected Sheet URL (using local CRM mode).';
      remoteState = null;
      render();
      if (saved) {
        try {
          remoteState = await fetchRemoteCrmData(saved);
          syncNotice = `Synced ${remoteState.leads?.length || 0} leads & ${remoteState.events?.length || 0} funnel events from Google Sheets.`;
        } catch (err) {
          syncNotice = `Saved endpoint! Live read returned: ${err.message} (check Web App access is set to "Anyone").`;
        }
        render();
      }
    });

    document.getElementById('crm-sync-btn')?.addEventListener('click', async () => {
      const ep = getCrmEndpoint();
      if (!ep) {
        syncNotice = 'Paste your Apps Script /exec URL above first to sync with Google Sheets.';
        render();
        return;
      }
      try {
        remoteState = await fetchRemoteCrmData(ep);
        syncNotice = `Synced at ${new Date().toLocaleTimeString()} — ${remoteState.leads?.length || 0} leads loaded.`;
      } catch (err) {
        syncNotice = `Sync failed: ${err.message}`;
      }
      render();
    });

    document.getElementById('crm-test-lead-btn')?.addEventListener('click', async () => {
      try {
        const { lead: testLead, confirmed } = await submitCrmLead({
          formName: 'crm-self-test',
          sourcePage: 'crm.html',
          occasion: 'Birthday Charter',
          name: '[TEST] Live Pipeline Verification',
          phone: '+1 305 555 0199',
          email: 'crm.verify@example.com',
          vessel: '80FT Azimut',
          marina: 'Miami Beach Marina',
          duration: '6h',
          date: '2026-12-27',
          startTime: '13:30',
          guests: 10,
          addons: 'Seabob, Floating Pool',
          estimatedTotal: 4700,
          notes: '[TEST] End-to-end CRM pipeline test entry.',
          language: 'en',
        });
        if (confirmed) {
          syncNotice = `Test lead ${testLead.leadId} posted and confirmed in Google Sheet.`;
        } else {
          syncNotice = `Test lead ${testLead.leadId} saved locally but NOT confirmed in Google Sheet — check the connection and try Sync.`;
        }
        if (getCrmEndpoint()) {
          try {
            remoteState = await fetchRemoteCrmData(getCrmEndpoint());
          } catch (err) {
            syncNotice += ` (Live re-read failed: ${err.message})`;
          }
        }
      } catch (err) {
        syncNotice = `Test lead failed: ${err.message}`;
      }
      render();
    });

    document.getElementById('crm-export-csv')?.addEventListener('click', () => {
      const headers = ['Lead ID', 'Status', 'Name', 'Phone', 'Email', 'Yacht', 'Marina', 'Duration', 'Date', 'Guests', 'Total', 'Source', 'Occasion', 'Notes'];
      const csvRows = [headers.join(',')].concat(
        visibleLeads.map((l) =>
          [l.leadId, l.status, l.name, l.phone, l.email, l.vessel, l.marina, l.duration, l.date, l.guests, l.estimatedTotal, l.sourcePage, l.occasion, l.notes]
            .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
            .join(',')
        )
      );
      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `one-marine-crm-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
    });

    document.getElementById('crm-toggle-test')?.addEventListener('change', (e) => {
      includeTest = e.target.checked;
      render();
    });

    document.getElementById('crm-status-filter')?.addEventListener('change', (e) => {
      statusFilter = e.target.value;
      render();
    });

    document.querySelectorAll('.crm-stage-select').forEach((sel) => {
      sel.addEventListener('change', async (e) => {
        const id = e.target.dataset.leadId;
        const val = e.target.value;
        await updateLocalLeadStatus(id, val);
        if (remoteState && Array.isArray(remoteState.leads)) {
          const item = remoteState.leads.find((l) => l.leadId === id);
          if (item) item.status = val;
        }
        syncNotice = `Updated ${id} -> ${val}`;
        render();
      });
    });

    createIcons({ icons });
  };

  render();

  // Auto-sync with the live Sheet on load so the dashboard shows remote
  // leads/events (not just the 3 local test scenarios) without a manual Sync.
  // The Apps Script GET takes ~3-5s (redirect chain), so show a visible
  // "Syncing..." state immediately, time out slow attempts, and retry once —
  // otherwise a quick look at the dashboard shows only local data with no
  // sign a sync is in flight.
  const autoSync = (attempt = 1) => {
    const ep = getCrmEndpoint();
    if (!ep) return;
    syncNotice = 'Syncing with Google Sheet…';
    render();
    const timeout = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('timed out after 15s')), 15000)
    );
    Promise.race([fetchRemoteCrmData(ep), timeout])
      .then((d) => {
        remoteState = d;
        syncNotice = `Synced ${d.leads?.length || 0} leads & ${d.events?.length || 0} funnel events from Google Sheets.`;
        render();
      })
      .catch((err) => {
        if (attempt < 2) {
          setTimeout(() => autoSync(attempt + 1), 2000);
        } else {
          syncNotice = `Live sync unavailable: ${err.message} (showing local data — tap Sync Sheet to retry).`;
          render();
        }
      });
  };
  autoSync();
}

window.addEventListener('DOMContentLoaded', initCrmDashboard);

// bfcache restore can serve a stale build (frozen JS/DOM from before a deploy).
// Force a fresh load so the dashboard always runs the current code.
window.addEventListener('pageshow', (e) => {
  if (e.persisted) window.location.reload();
});
