import"./main-BB3tULF2.js";import{c as B,i as A}from"./lucide-CLinycet.js";import{c as P,P as k,s as R,f,g as E,a as I,u as M,b as j}from"./crmClient-DOJG2150.js";function a(m){return String(m??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function N(m){const i=String(m||"").trim();if(!i)return"Flexible";if(/^\d{4}-\d{2}-\d{2}$/.test(i))return i;const u=new Date(i);return!Number.isNaN(u.getTime())&&i.includes("T")?u.toISOString().slice(0,10):i}function G(m){const i=String(m||"").trim();if(!i)return"";if(/^\d{1,2}:\d{2}(\s?[AP]M)?$/i.test(i))return i;const u=new Date(i);return!Number.isNaN(u.getTime())&&i.includes("T")?u.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"}):i}function O(){const m=document.getElementById("crm-app");if(!m)return;let i="ALL",u=!0,o=null,d="";const L=t=>{const c=new URLSearchParams;return t.name&&c.set("guest",String(t.name).replace("[TEST] ","")),t.vessel&&c.set("yacht",t.vessel),t.phone&&c.set("phone",t.phone),t.email&&c.set("email",t.email),t.occasion&&c.set("occasion",t.occasion),t.language&&c.set("lang",t.language),`./review-request.html?${c.toString()}`},T=()=>{const t=j({includeTestScenarios:u});if(o&&Array.isArray(o.leads)){const c=u?o.leads:o.leads.filter(s=>!s.isTest&&!String(s.name||"").includes("[TEST]"));return{endpoint:t.endpoint,connected:!!t.endpoint,leads:c,events:o.events||t.events,feedback:o.feedback||t.feedback}}return{endpoint:t.endpoint,connected:!!t.endpoint,leads:t.leads,events:t.events,feedback:t.feedback}},x=()=>{var h,F,C,S,w,$;const t=T(),c=i==="ALL"?t.leads:t.leads.filter(e=>e.status===i),s=P(t.events,t.leads),g=Math.max(1,s.pageViews,s.vesselInteractions,s.builderStarts,s.whatsappClicks+s.phoneClicks,s.leadsCount),v=e=>Math.max(e>0?6:0,Math.round(e/g*100));m.innerHTML=`
      <div class="min-h-screen bg-[#F0EEE9] text-[#1C1917] pb-16">
        <!-- Pantone Cloud Dancer Sticky Top Bar -->
        <header class="sticky top-0 z-40 bg-[#F0EEE9]/95 backdrop-blur-xl border-b border-[#E5E0D8]">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
            <div class="flex items-center gap-3">
              <img src="/one-marine-miami-staging/media/brand/OneMarineLogo.png" alt="One Marine Miami" class="h-9 w-auto object-contain" />
              <div>
                <div class="text-[10px] uppercase tracking-[0.24em] text-[#B5894C] font-semibold">Pantone Cloud Dancer · Workspace</div>
                <h1 class="font-luxury text-2xl sm:text-3xl text-[#1C1917] leading-none">One Marine CRM</h1>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2 text-xs">
              <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${t.connected?"bg-emerald-50 border-emerald-200 text-emerald-800":"bg-[#FFFFFF] border-[#E5E0D8] text-[#6E6259]"} font-medium">
                <span class="w-2 h-2 rounded-full ${t.connected?"bg-emerald-500":"bg-[#D8A96B]"}"></span>
                <span>${t.connected?"Google Sheet Connected":"Local Demo Mode"}</span>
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
                value="${a(t.endpoint)}"
                placeholder="https://script.google.com/macros/s/.../exec"
                class="flex-1 bg-[#F0EEE9] border border-[#E5E0D8] rounded-xl px-4 py-2.5 text-xs text-[#1C1917] placeholder-[#9C8772] focus:outline-none focus:border-[#B5894C]"
              />
              <button type="submit" class="px-5 py-2.5 rounded-xl bg-[#D8A96B] hover:bg-[#C69351] text-[#1C1917] text-xs font-semibold transition-colors whitespace-nowrap">
                Save &amp; Connect Sheet
              </button>
            </form>
            ${d?`<p class="text-xs font-medium text-[#8C6239]">${a(d)}</p>`:""}
          </section>

          <!-- Top 6 KPI Strip -->
          <section class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div class="bg-[#FFFFFF] border border-[#E5E0D8] rounded-2xl p-4">
              <div class="text-[10px] uppercase tracking-[0.2em] text-[#6E6259]">Total Leads</div>
              <div class="font-luxury text-4xl text-[#1C1917] mt-1">${s.leadsCount}</div>
            </div>
            <div class="bg-[#FFFFFF] border border-[#E5E0D8] rounded-2xl p-4">
              <div class="text-[10px] uppercase tracking-[0.2em] text-[#6E6259]">Pipeline Value</div>
              <div class="font-luxury text-4xl text-[#8C6239] mt-1">$${s.pipelineValue.toLocaleString()}</div>
            </div>
            <div class="bg-[#FFFFFF] border border-[#E5E0D8] rounded-2xl p-4">
              <div class="text-[10px] uppercase tracking-[0.2em] text-[#6E6259]">Page Views</div>
              <div class="font-luxury text-4xl text-[#1C1917] mt-1">${s.pageViews}</div>
            </div>
            <div class="bg-[#FFFFFF] border border-[#E5E0D8] rounded-2xl p-4">
              <div class="text-[10px] uppercase tracking-[0.2em] text-[#6E6259]">Yacht Clicks</div>
              <div class="font-luxury text-4xl text-[#1C1917] mt-1">${s.vesselInteractions}</div>
            </div>
            <div class="bg-[#FFFFFF] border border-[#E5E0D8] rounded-2xl p-4">
              <div class="text-[10px] uppercase tracking-[0.2em] text-[#6E6259]">WhatsApp &amp; Calls</div>
              <div class="font-luxury text-4xl text-[#1C1917] mt-1">${s.whatsappClicks+s.phoneClicks}</div>
            </div>
            <div class="bg-[#FFFFFF] border border-[#E5E0D8] rounded-2xl p-4">
              <div class="text-[10px] uppercase tracking-[0.2em] text-[#6E6259]">Lead Conv. Rate</div>
              <div class="font-luxury text-4xl text-[#1C1917] mt-1">${s.conversionRate}%</div>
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
                  <input id="crm-toggle-test" type="checkbox" ${u?"checked":""} class="accent-[#B5894C]" />
                  <span>Show [TEST] Scenarios (${t.leads.filter(e=>e.isTest).length})</span>
                </label>

                <select id="crm-status-filter" class="bg-[#F0EEE9] border border-[#E5E0D8] rounded-full px-3.5 py-1.5 text-xs font-medium text-[#1C1917]">
                  <option value="ALL" ${i==="ALL"?"selected":""}>All Statuses (${t.leads.length})</option>
                  ${k.map(e=>`<option value="${e}" ${i===e?"selected":""}>${e}</option>`).join("")}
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
                  ${c.length===0?'<tr><td colspan="6" class="py-8 text-center text-[#6E6259] italic">No leads match this filter yet.</td></tr>':c.map(e=>{const r=String(e.phone||"").replace(/\D/g,""),l=r?`https://wa.me/${r}?text=${encodeURIComponent(`Hi ${String(e.name||"").replace("[TEST] ","")}! Following up from One Marine Miami regarding your ${e.vessel||"yacht charter"}.`)}`:"https://wa.me/16454005499";return`
                              <tr class="hover:bg-[#FAF8F5]">
                                <td class="py-4 pr-4 align-top">
                                  <div class="flex items-center gap-1.5 font-semibold text-[#1C1917]">
                                    ${e.isTest?'<span class="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 text-[9px] font-bold">TEST</span>':""}
                                    <span>${a(e.name||"Unnamed Lead")}</span>
                                  </div>
                                  <div class="text-[11px] text-[#6E6259] mt-0.5">${a(e.phone&&e.phone!=="#ERROR!"?e.phone:"-")} · ${a(e.email||"-")}</div>
                                  ${e.notes?`<div class="text-[11px] text-[#8C6239] mt-1 max-w-[260px]">${a(e.notes)}</div>`:""}
                                </td>
                                <td class="py-4 pr-4 align-top">
                                  <div class="font-medium text-[#1C1917]">${a(e.vessel||"TBD")}</div>
                                  <div class="text-[11px] text-[#6E6259]">${a(e.marina||"Miami")} · ${a(e.duration||"-")} · ${e.guests||"-"} guests</div>
                                  <div class="text-[11px] text-[#6E6259]">${a(N(e.date))}${e.startTime?` · ${a(G(e.startTime))}`:""}</div>
                                </td>
                                <td class="py-4 pr-4 align-top">
                                  <span class="inline-block px-2.5 py-0.5 rounded-full bg-[#F0EEE9] border border-[#E5E0D8] text-[11px] text-[#1C1917]">${a(e.occasion||e.formName||"Charter")}</span>
                                  <div class="text-[10px] text-[#6E6259] mt-1">${a(e.sourcePage||"index.html")} (${(e.language||"en").toUpperCase()})</div>
                                </td>
                                <td class="py-4 pr-4 align-top font-semibold text-[#1C1917]">
                                  $${Number(e.estimatedTotal||0).toLocaleString()}
                                </td>
                                <td class="py-4 pr-4 align-top">
                                  <select data-lead-id="${a(e.leadId)}" class="crm-stage-select bg-[#F0EEE9] border border-[#E5E0D8] rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#1C1917]">
                                    ${k.map(p=>`<option value="${p}" ${e.status===p?"selected":""}>${p}</option>`).join("")}
                                  </select>
                                </td>
                                <td class="py-4 text-right align-top">
                                  <div class="inline-flex flex-wrap justify-end gap-1.5">
                                    <a href="${l}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 rounded-lg bg-[#F0EEE9] border border-[#E5E0D8] hover:border-[#B5894C] text-[11px] font-medium text-[#1C1917]">WhatsApp</a>
                                    <a href="${L(e)}" class="px-2.5 py-1.5 rounded-lg bg-[#D8A96B] hover:bg-[#C69351] text-[11px] font-semibold text-[#1C1917]">Request Review →</a>
                                  </div>
                                </td>
                              </tr>`}).join("")}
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
                ${[["Page Views",s.pageViews],["Yacht Preview & Gallery Clicks",s.vesselInteractions],["Builder / Customize Opens",s.builderStarts],["WhatsApp & Phone Clicks",s.whatsappClicks+s.phoneClicks],["Submitted Leads",s.leadsCount]].map(([e,r])=>`
                    <div class="space-y-1">
                      <div class="flex justify-between text-[#1C1917] font-medium">
                        <span>${e}</span>
                        <span>${r}</span>
                      </div>
                      <div class="h-2.5 rounded-full bg-[#F0EEE9] overflow-hidden">
                        <div class="h-full rounded-full bg-[#D8A96B]" style="width:${v(r)}%"></div>
                      </div>
                    </div>`).join("")}
              </div>
            </div>

            <!-- Live Click Event Stream -->
            <div class="lg:col-span-7 bg-[#FFFFFF] border border-[#E5E0D8] rounded-3xl p-6 shadow-sm space-y-4">
              <div class="flex items-center justify-between">
                <div>
                  <div class="text-[11px] uppercase tracking-[0.22em] text-[#B5894C] font-semibold">Telemetry Log</div>
                  <h3 class="font-luxury text-3xl text-[#1C1917]">Recent Clicks &amp; Funnel Events</h3>
                </div>
                <span class="text-xs text-[#6E6259]">${t.events.length} events</span>
              </div>
              <div class="max-h-64 overflow-y-auto divide-y divide-[#E5E0D8] text-xs">
                ${t.events.length===0?'<p class="py-6 text-center text-[#6E6259] italic">Interact with the main site, filters, WhatsApp, or landing pages to see live click events here.</p>':t.events.slice(0,25).map(e=>`
                          <div class="py-2.5 flex items-center justify-between gap-3">
                            <div>
                              <span class="px-2 py-0.5 rounded bg-[#F0EEE9] border border-[#E5E0D8] font-semibold text-[10px] uppercase tracking-wider text-[#1C1917]">${a(e.eventType)}</span>
                              <span class="text-[#1C1917] ml-1.5">${a(e.vessel||e.label||e.page)}</span>
                            </div>
                            <span class="text-[11px] text-[#6E6259] shrink-0">${a(e.page)} · ${new Date(e.timestamp).toLocaleTimeString()}</span>
                          </div>`).join("")}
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
              <span class="text-xs text-[#6E6259]">${t.feedback.length} entries</span>
            </div>
            ${t.feedback.length===0?'<p class="text-xs text-[#6E6259] italic">No 1–3★ private escalations logged.</p>':`<div class="divide-y divide-[#E5E0D8] text-xs">${t.feedback.map(e=>`
                      <div class="py-3 flex flex-wrap justify-between gap-3">
                        <div>
                          <strong class="text-[#1C1917]">${e.rating}★ — ${a(e.guest||"Guest")}</strong>
                          <span class="text-[#6E6259]">(${a(e.yacht||"-")})</span>
                          <p class="text-[#1C1917] mt-1">${a(e.message)}</p>
                        </div>
                        <div class="text-[11px] text-[#6E6259]">${a(e.email||"")} ${a(e.phone||"")}</div>
                      </div>`).join("")}</div>`}
          </section>
        </main>
      </div>
    `,(h=document.getElementById("crm-endpoint-form"))==null||h.addEventListener("submit",async e=>{var p,n,b;e.preventDefault();const r=((p=document.getElementById("crm-endpoint-input"))==null?void 0:p.value)||"",l=R(r);if(!l&&r.trim()){d="Please enter a valid https://script.google.com/macros/s/.../exec URL.",x();return}if(d=l?"Google Sheet Apps Script URL saved! Syncing...":"Disconnected Sheet URL (using local CRM mode).",o=null,x(),l){try{o=await f(l),d=`Synced ${((n=o.leads)==null?void 0:n.length)||0} leads & ${((b=o.events)==null?void 0:b.length)||0} funnel events from Google Sheets.`}catch(D){d=`Saved endpoint! Live read returned: ${D.message} (check Web App access is set to "Anyone").`}x()}}),(F=document.getElementById("crm-sync-btn"))==null||F.addEventListener("click",async()=>{var r;const e=E();if(!e){d="Paste your Apps Script /exec URL above first to sync with Google Sheets.",x();return}try{o=await f(e),d=`Synced at ${new Date().toLocaleTimeString()} — ${((r=o.leads)==null?void 0:r.length)||0} leads loaded.`}catch(l){d=`Sync failed: ${l.message}`}x()}),(C=document.getElementById("crm-test-lead-btn"))==null||C.addEventListener("click",async()=>{try{const{lead:e,confirmed:r}=await I({formName:"crm-self-test",sourcePage:"crm.html",occasion:"Birthday Charter",name:"[TEST] Live Pipeline Verification",phone:"+1 305 555 0199",email:"crm.verify@example.com",vessel:"80FT Azimut",marina:"Miami Beach Marina",duration:"6h",date:"2026-12-27",startTime:"13:30",guests:10,addons:"Seabob, Floating Pool",estimatedTotal:4700,notes:"[TEST] End-to-end CRM pipeline test entry.",language:"en"});if(r?d=`Test lead ${e.leadId} posted and confirmed in Google Sheet.`:d=`Test lead ${e.leadId} saved locally but NOT confirmed in Google Sheet — check the connection and try Sync.`,E())try{o=await f(E())}catch(l){d+=` (Live re-read failed: ${l.message})`}}catch(e){d=`Test lead failed: ${e.message}`}x()}),(S=document.getElementById("crm-export-csv"))==null||S.addEventListener("click",()=>{const r=[["Lead ID","Status","Name","Phone","Email","Yacht","Marina","Duration","Date","Guests","Total","Source","Occasion","Notes"].join(",")].concat(c.map(n=>[n.leadId,n.status,n.name,n.phone,n.email,n.vessel,n.marina,n.duration,n.date,n.guests,n.estimatedTotal,n.sourcePage,n.occasion,n.notes].map(b=>`"${String(b??"").replace(/"/g,'""')}"`).join(","))),l=new Blob([r.join(`
`)],{type:"text/csv;charset=utf-8;"}),p=document.createElement("a");p.href=URL.createObjectURL(l),p.download=`one-marine-crm-${new Date().toISOString().slice(0,10)}.csv`,p.click()}),(w=document.getElementById("crm-toggle-test"))==null||w.addEventListener("change",e=>{u=e.target.checked,x()}),($=document.getElementById("crm-status-filter"))==null||$.addEventListener("change",e=>{i=e.target.value,x()}),document.querySelectorAll(".crm-stage-select").forEach(e=>{e.addEventListener("change",async r=>{const l=r.target.dataset.leadId,p=r.target.value;if(await M(l,p),o&&Array.isArray(o.leads)){const n=o.leads.find(b=>b.leadId===l);n&&(n.status=p)}d=`Updated ${l} -> ${p}`,x()})}),B({icons:A})};x();const y=(t=1)=>{const c=E();if(!c)return;d="Syncing with Google Sheet…",x();const s=new Promise((g,v)=>setTimeout(()=>v(new Error("timed out after 15s")),15e3));Promise.race([f(c),s]).then(g=>{var v,h;o=g,d=`Synced ${((v=g.leads)==null?void 0:v.length)||0} leads & ${((h=g.events)==null?void 0:h.length)||0} funnel events from Google Sheets.`,x()}).catch(g=>{t<2?setTimeout(()=>y(t+1),2e3):(d=`Live sync unavailable: ${g.message} (showing local data — tap Sync Sheet to retry).`,x())})};y()}window.addEventListener("DOMContentLoaded",O);window.addEventListener("pageshow",m=>{m.persisted&&window.location.reload()});
