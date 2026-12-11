import './styles/main.css';
import { initThemeSwitcher } from './lib/themeSwitcher.js';
import { refreshIcons } from './lib/icons.js';
import { FLEET, ADDONS, MANAGEMENT_TIERS } from './data/catalog.js';
import { LANDING_PAGES, LANDING_PAGE_ORDER } from './data/landingPages.js';
import { postNetlifyForm } from './components/charterBuilder.js';
import { installGlobalClickTracking, submitCrmLead } from './lib/crmClient.js';
import { gateImages } from './lib/lazyImages.js';
import { initLuxuryScroll } from './lib/luxuryScroll.js';
import { heroSrc } from './lib/heroSrc.js';



function getInitialLang() {
  const q = new URLSearchParams(window.location.search).get('lang');
  return q === 'es' ? 'es' : 'en';
}

function renderLandingPage() {
  const slug = document.body.dataset.page || 'birthdays';
  const page = LANDING_PAGES[slug] || LANDING_PAGES.birthdays;
  let lang = getInitialLang();
  let openFaqIdx = 0;

  const app = document.getElementById('landing-app');
  if (!app) return;

  const render = () => {
    const isEs = lang === 'es';
    document.documentElement.lang = lang;
    const copy = isEs ? page.es : page.en;
    const vessels = page.fleetIds.map((id) => FLEET.find((v) => v.id === id)).filter(Boolean);
    const addons = page.addonIds.map((id) => ADDONS.find((a) => a.id === id)).filter(Boolean);
    const primaryVessel = vessels[0] || FLEET[0];
    const isMgmt = !!page.showManagementTiers;
    // Corporate/Bachelorette don't recommend the Sea Ray — never default
    // their form to it (audit 2026-12-11).
    const vesselDefaultNotSure = ['corporate-events', 'bachelorettes'].includes(page.slug);
    const inputCls =
      'bg-[#FAF6EE] border border-[#D8A96B]/25 rounded-xl px-3.5 py-2.5 text-xs text-[#140F0C] placeholder-[#9C8772] focus:outline-none focus:border-[#D8A96B]';
    const waUrl = `https://wa.me/16454005499?text=${encodeURIComponent(copy.whatsappText)}`;

    app.innerHTML = `
      <!-- FLOATING HEADER -->
      <header class="fixed top-0 inset-x-0 z-50 bg-[#140F0C]/90 backdrop-blur-xl border-b border-[#D8A96B]/20">
        <div class="max-w-[1440px] mx-auto h-[72px] sm:h-[80px] px-4 sm:px-8 flex items-center justify-between gap-3">
          <a href="./index.html?lang=${lang}" class="flex items-center gap-2.5 shrink-0 whitespace-nowrap" aria-label="One Marine Miami">
            <img src="/media/brand/OneMarineLogo.png" alt="One Marine Miami" class="h-9 sm:h-10 w-auto object-contain brightness-0 invert" />
            <span class="hidden sm:inline font-display text-xs xl:text-sm font-semibold tracking-[0.22em] text-[#FAF3E8]">ONE MARINE</span>
          </a>

          <nav class="hidden lg:flex items-center gap-5 xl:gap-6 text-[13px] font-medium whitespace-nowrap">
            ${LANDING_PAGE_ORDER.map((key) => {
              const p = LANDING_PAGES[key];
              const lbl = isEs ? p.es.navLabel : p.en.navLabel;
              const active = key === page.slug;
              return `<a href="${p.href}?lang=${lang}" class="${active ? 'text-[#F3D9AD] font-semibold' : 'text-[#DDD0BE] hover:text-[#FAF3E8]'} transition-colors">${lbl}</a>`;
            }).join('')}
          </nav>

          <div class="flex items-center gap-2 sm:gap-2.5 shrink-0 whitespace-nowrap">
            <a href="tel:6454005499" class="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-[#FAF3E8] hover:text-[#F3D9AD] transition-colors">
              <i data-lucide="phone" class="w-3.5 h-3.5 text-[#D8A96B]"></i>645-400-5499
            </a>
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" class="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#D8A96B]/30 bg-[#241B15]/80 text-emerald-400 hover:border-emerald-400 transition-colors">
              <i data-lucide="message-circle" class="w-4 h-4"></i>
            </a>
            <button id="lp-lang-toggle" type="button" class="px-2.5 py-1.5 rounded-full text-xs font-semibold border border-[#D8A96B]/30 bg-[#241B15]/80 hover:bg-[#2C211A] text-[#FAF3E8] transition-colors">
              ${isEs ? '<span class="text-[#BFA992]">EN</span> <span class="text-white/30">|</span> ES' : 'EN <span class="text-white/30">|</span> <span class="text-[#BFA992]">ES</span>'}
            </button>

            <a href="./index.html?vessel=${primaryVessel.id}&lang=${lang}#charter-builder" class="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-full text-xs font-semibold bg-[#D8A96B] hover:bg-[#F3D9AD] text-[#140F0C] transition-colors shadow-lg">
              <span>${isEs ? 'Cotizar Ahora' : 'Book Charter'}</span>
              <i data-lucide="arrow-up-right" class="w-3.5 h-3.5"></i>
            </a>

            <button id="lp-mob-btn" type="button" class="lg:hidden p-2 rounded-full border border-[#D8A96B]/30 bg-[#241B15] text-[#FAF3E8]" aria-label="Menu">
              <i data-lucide="menu" class="w-4 h-4"></i>
            </button>
          </div>
        </div>

        <div id="lp-mob-menu" class="hidden lg:hidden border-t border-[#D8A96B]/20 bg-[#1C1510]/95 px-4 py-4 space-y-1.5 text-sm">
          <a href="./index.html?lang=${lang}" class="block px-3 py-2 rounded-lg text-[#BFA992] hover:text-[#FAF3E8]">← ${isEs ? 'Inicio One Marine' : 'Main Fleet Home'}</a>
          ${LANDING_PAGE_ORDER.map((key) => {
            const p = LANDING_PAGES[key];
            const lbl = isEs ? p.es.navLabel : p.en.navLabel;
            return `<a href="${p.href}?lang=${lang}" class="block px-3 py-2 rounded-lg ${key === page.slug ? 'bg-[#241B15] text-[#F3D9AD] font-semibold' : 'text-[#FAF3E8] hover:bg-[#241B15]'}">${lbl}</a>`;
          }).join('')}
          <div class="flex items-center gap-4 px-3 py-2.5 border-t border-white/10 text-sm">
            <a href="tel:6454005499" class="text-white font-semibold">645-400-5499</a>
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="text-emerald-400 font-semibold">WhatsApp</a>
          </div>
        </div>
      </header>

      <main class="pt-[72px] sm:pt-[80px]">
        <!-- HERO -->
        <section class="lp-hero relative min-h-[92svh] flex items-end bg-[#140F0C] overflow-hidden border-b border-[#D8A96B]/20">
          <img src="${heroSrc(page.heroImg)}" alt="${copy.navLabel}" fetchpriority="high" decoding="async" class="lp-hero-ken-burns absolute inset-0 w-full h-full object-cover object-center opacity-80" />
          <div class="lp-hero-overlay"></div>

          <div class="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
            <p class="text-[11px] uppercase tracking-[0.28em] text-[#D8A96B] font-semibold">${copy.eyebrow}</p>
            <h1 class="font-luxury text-4xl sm:text-6xl lg:text-7xl font-normal text-[#FAF3E8] mt-2 leading-[1.03]">${copy.titleHtml}</h1>
            <p class="text-sm sm:text-base text-[#DDD0BE] mt-4 max-w-2xl leading-relaxed">${copy.subtitle}</p>
            <div class="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#241B15]/85 border border-[#D8A96B]/30 text-xs text-[#F3D9AD]">
              <i data-lucide="sparkles" class="w-3.5 h-3.5 text-[#D8A96B]"></i>
              <span>${copy.startingTag}</span>
            </div>

            <div class="mt-7 flex flex-wrap items-center gap-3">
              <a href="${page.showManagementTiers ? '#lp-inquiry' : `./index.html?vessel=${primaryVessel.id}&lang=${lang}#charter-builder`}" class="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#D8A96B] hover:bg-[#F3D9AD] text-[#140F0C] font-semibold text-xs sm:text-sm transition-colors shadow-xl">
                <span>${copy.ctaPrimary}</span>
                <i data-lucide="arrow-up-right" class="w-4 h-4"></i>
              </a>
              <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-[#1C1510]/85 border border-[#D8A96B]/40 text-[#FAF3E8] hover:border-[#F3D9AD] hover:text-[#F3D9AD] font-medium text-xs sm:text-sm transition-colors">
                <i data-lucide="message-circle" class="w-4 h-4 text-[#D8A96B]"></i>
                <span>WhatsApp Concierge</span>
              </a>
              <a href="#lp-inquiry" class="inline-flex items-center gap-1.5 px-4 py-3.5 text-xs font-semibold text-[#F3D9AD] hover:underline">
                <span>${isEs ? 'Formulario Rápido ↓' : 'Quick Inquiry Form ↓'}</span>
              </a>
            </div>
          </div>
        </section>

        <!-- 4 PILLARS -->
        <section class="bg-white py-20 sm:py-28">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              ${copy.pillars
                .map(
                  (p) => `
                  <div class="bg-white border border-[#D8A96B]/20 rounded-2xl p-6 space-y-2.5">
                    <div class="w-10 h-10 rounded-xl bg-[#D8A96B]/15 border border-[#D8A96B]/30 text-[#9A7434] flex items-center justify-center">
                      <i data-lucide="${p.icon}" class="w-4 h-4"></i>
                    </div>
                    <h2 class="font-luxury text-2xl text-[#140F0C]">${p.title}</h2>
                    <p class="text-xs sm:text-sm text-[#140F0C]/65 leading-relaxed">${p.desc}</p>
                  </div>`
                )
                .join('')}
            </div>
          </div>
        </section>

        <!-- CURATED ITINERARY -->
        <section class="bg-[#FAF6EE] py-20 sm:py-28">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center max-w-2xl mx-auto mb-12">
              <span class="text-[11px] uppercase tracking-[0.28em] text-[#9A7434] font-semibold">${isEs ? 'Experiencia Paso a Paso' : 'Step-by-Step Experience'}</span>
              <h2 class="font-luxury text-5xl sm:text-6xl text-[#140F0C] mt-2">${copy.itineraryTitle}</h2>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              ${copy.itinerary
                .map(
                  (step, idx) => `
                  <div class="bg-white border border-[#D8A96B]/20 rounded-2xl p-6 relative">
                    <div class="flex items-center justify-between text-xs text-[#9A7434] font-semibold uppercase tracking-[0.2em] mb-3">
                      <span>${step.time}</span>
                      <span class="text-[#140F0C]/50">0${idx + 1}</span>
                    </div>
                    <h3 class="font-luxury text-2xl text-[#140F0C] mb-2">${step.title}</h3>
                    <p class="text-xs sm:text-sm text-[#140F0C]/65 leading-relaxed">${step.desc}</p>
                  </div>`
                )
                .join('')}
            </div>
          </div>
        </section>

        <!-- RECOMMENDED FLEET -->
        <section class="bg-white py-20 sm:py-28">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <span class="text-[11px] uppercase tracking-[0.28em] text-[#9A7434] font-semibold">${isEs ? 'Embarcaciones Recomendadas' : 'Recommended Yachts'}</span>
                <h2 class="font-luxury text-5xl sm:text-6xl text-[#140F0C] mt-2">${isEs ? 'Flota Ideal Para' : 'Best Fleet Picks for'} <span class="italic text-[#9A7434]">${copy.navLabel}</span></h2>
              </div>
              <a href="./index.html?lang=${lang}#fleet" class="text-xs font-semibold text-[#9A7434] hover:text-[#9A7434] uppercase tracking-[0.2em]">${isEs ? 'Ver los 9 Yates →' : 'View Full 9-Yacht Fleet →'}</a>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
              ${vessels
                .map(
                  (v) => `
                  <div class="bg-white border border-[#D8A96B]/25 rounded-3xl overflow-hidden flex flex-col justify-between hover:border-[#D8A96B]/60 transition-colors">
                    <div>
                      <div class="relative h-56 overflow-hidden">
                        <img data-src="${v.img}" loading="lazy" decoding="async" alt="${v.name}" class="w-full h-full object-cover" />
                        <div class="absolute inset-0 bg-gradient-to-t from-[#241B15] via-transparent to-transparent"></div>
                        <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/55 border border-[#D8A96B]/30 text-[10px] uppercase tracking-wider text-[#F3D9AD]">${v.marina}</span>
                      </div>
                      <div class="p-6 space-y-2">
                        <div class="text-[10px] uppercase tracking-[0.22em] text-[#9A7434] font-semibold">${v.length}FT · ${v.guests || 13} ${isEs ? 'Invitados USCG' : 'USCG Guests'}</div>
                        <h3 class="font-luxury text-3xl text-[#140F0C]">${v.name}</h3>
                        <p class="text-xs text-[#140F0C]/65 leading-relaxed">${isEs ? v.highlightEs || v.highlight : v.highlight}</p>
                        <div class="pt-3 grid grid-cols-3 gap-2 border-t border-[#D8A96B]/15 text-xs">
                          <div><span class="block text-[10px] text-[#140F0C]/60">4h</span><strong class="text-[#140F0C]">$${v.price.toLocaleString()}</strong></div>
                          <div><span class="block text-[10px] text-[#140F0C]/60">6h</span><strong class="text-[#140F0C]">$${v.rates['6h'].toLocaleString()}</strong></div>
                          <div><span class="block text-[10px] text-[#140F0C]/60">8h</span><strong class="text-[#140F0C]">$${v.rates['8h'].toLocaleString()}</strong></div>
                        </div>
                      </div>
                    </div>
                    <div class="px-6 pb-6">
                      <a href="./index.html?vessel=${v.id}&lang=${lang}#charter-builder" class="flex items-center justify-center w-full min-h-[44px] rounded-full bg-[#D8A96B] hover:bg-[#F3D9AD] text-[#140F0C] font-semibold text-xs transition-colors">
                        ${isEs ? 'Configurar Este Yate →' : 'Configure This Yacht →'}
                      </a>
                    </div>
                  </div>`
                )
                .join('')}
            </div>
          </div>
        </section>

        <!-- MANAGEMENT TIERS OR CURATED ADD-ONS -->
        <section class="bg-[#FAF6EE] py-20 sm:py-28">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            ${
              page.showManagementTiers
                ? `
                <div class="text-center max-w-2xl mx-auto mb-12">
                  <span class="text-[11px] uppercase tracking-[0.28em] text-[#9A7434] font-semibold">${isEs ? 'Niveles de Gestión' : 'Owner Stewardship Tiers'}</span>
                  <h2 class="font-luxury text-5xl sm:text-6xl text-[#140F0C] mt-2">${isEs ? 'Silver, Gold y' : 'Silver, Gold &'} <span class="italic text-[#9A7434]">Platinum</span></h2>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                  ${MANAGEMENT_TIERS.map(
                    (t) => `
                    <div class="${t.featured ? 'bg-white border-[#D8A96B]' : 'bg-white border-[#D8A96B]/20'} border rounded-3xl p-7 flex flex-col justify-between gap-5">
                      <div class="space-y-3">
                        <span class="inline-block px-3 py-1 rounded-full bg-[#D8A96B]/15 border border-[#D8A96B]/30 text-[10px] uppercase tracking-[0.2em] text-[#9A7434]">${isEs ? t.badgeEs : t.badge}</span>
                        <h3 class="font-luxury text-3xl text-[#140F0C]">${isEs ? t.nameEs : t.name}</h3>
                        <p class="text-[11px] uppercase tracking-[0.18em] text-[#9A7434] font-semibold">${isEs ? 'Propuesta a medida según embarcación' : 'Custom proposal by vessel'}</p>
                        <p class="text-xs text-[#140F0C]/65 leading-relaxed">${isEs ? t.summaryEs : t.summary}</p>
                        <ul class="space-y-2 pt-3 border-t border-[#D8A96B]/15 text-xs text-[#140F0C]">
                          ${(isEs ? t.featuresEs : t.features).map((f) => `<li class="flex items-start gap-2"><i data-lucide="check" class="w-3.5 h-3.5 text-[#9A7434] shrink-0 mt-0.5"></i><span>${f}</span></li>`).join('')}
                        </ul>
                      </div>
                      <a href="#lp-inquiry" class="block text-center py-2.5 rounded-full ${t.featured ? 'bg-[#D8A96B] text-[#140F0C]' : 'border border-[#D8A96B]/40 text-[#140F0C]'} font-semibold text-xs hover:opacity-90">
                        ${isEs ? 'Solicitar Este Nivel' : 'Select This Tier'}
                      </a>
                    </div>`
                  ).join('')}
                </div>
                `
                : `
                <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                  <div>
                    <span class="text-[11px] uppercase tracking-[0.28em] text-[#9A7434] font-semibold">${isEs ? 'Extras Populares' : 'Popular Upgrades'}</span>
                    <h2 class="font-luxury text-5xl sm:text-6xl text-[#140F0C] mt-2">${isEs ? 'Completa Tu' : 'Elevate Your'} <span class="italic text-[#9A7434]">${copy.navLabel}</span></h2>
                  </div>
                  <a href="./index.html?lang=${lang}#addons" class="text-xs font-semibold text-[#9A7434] hover:text-[#9A7434] uppercase tracking-[0.2em]">${isEs ? 'Ver Los 37 Extras y Catering →' : 'Explore All 37 Add-Ons & Catering →'}</a>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  ${addons
                    .map(
                      (a) => `
                      <div class="bg-white border border-[#D8A96B]/20 rounded-2xl overflow-hidden flex flex-col justify-between">
                        <div class="relative h-44 overflow-hidden">
                          <img data-src="${a.img}" loading="lazy" decoding="async" alt="${isEs ? a.nameEs || a.name : a.name}" class="w-full h-full object-cover" />
                          <div class="absolute inset-0 bg-gradient-to-t from-[#1C1510] via-transparent to-transparent"></div>
                          <span class="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-black/55 border border-[#D8A96B]/30 text-[11px] font-semibold text-[#F3D9AD]">${a.price != null ? `$${Number(a.price).toLocaleString()}` : isEs ? 'Cotización' : 'Custom Quote'}</span>
                        </div>
                        <div class="p-4 space-y-1.5">
                          <div class="text-[10px] uppercase tracking-[0.18em] text-[#9A7434]">${a.category}</div>
                          <h3 class="text-sm font-semibold text-[#140F0C]">${isEs ? a.nameEs || a.name : a.name}</h3>
                          <p class="text-xs text-[#140F0C]/60 leading-snug">${isEs ? a.descEs || a.desc || '' : a.desc || ''}</p>
                        </div>
                      </div>`
                    )
                    .join('')}
                </div>
                `
            }
          </div>
        </section>

        <!-- OCCASION FAQ + DEDICATED LEAD FORM -->
        <section id="lp-inquiry" class="bg-white py-20 sm:py-28">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div class="lg:col-span-6 space-y-6">
              <div>
                <span class="text-[11px] uppercase tracking-[0.28em] text-[#9A7434] font-semibold">${isEs ? 'Preguntas Clave' : 'Concierge FAQ'}</span>
                <h2 class="font-luxury text-4xl text-[#140F0C] mt-1">${copy.navLabel} <span class="italic text-[#9A7434]">${isEs ? 'Preguntas Frecuentes' : 'Details'}</span></h2>
              </div>
              <div class="border-t border-[#D8A96B]/20">
                ${copy.faqs
                  .map(
                    (f, idx) => `
                    <div class="border-b border-[#D8A96B]/20">
                      <button type="button" data-faq-idx="${idx}" class="lp-faq-btn w-full py-4 text-left flex items-center justify-between gap-3 text-sm font-medium text-[#140F0C] hover:text-[#9A7434]">
                        <span>${f.q}</span>
                        <i data-lucide="${openFaqIdx === idx ? 'minus' : 'plus'}" class="w-4 h-4 text-[#9A7434] shrink-0"></i>
                      </button>
                      <div class="${openFaqIdx === idx ? 'block' : 'hidden'} pb-4 text-xs sm:text-sm text-[#140F0C]/65 leading-relaxed">${f.a}</div>
                    </div>`
                  )
                  .join('')}
              </div>
            </div>

            <div class="lg:col-span-6 bg-white border border-[#D8A96B]/30 rounded-3xl p-6 sm:p-8 shadow-2xl">
              <div class="text-[11px] uppercase tracking-[0.24em] text-[#9A7434] font-semibold">${isEs ? 'Cotización Personalizada' : 'Concierge Request'}</div>
              <h3 class="font-luxury text-3xl sm:text-4xl text-[#140F0C] mt-1">${copy.ctaPrimary}</h3>
              <p class="text-xs text-[#140F0C]/60 mt-1.5">${isEs ? 'Confirmación directa en 24 horas por Julio & el equipo One Marine Miami.' : 'Direct confirmation within 24 hours from Julio & the One Marine team.'}</p>
              <p class="text-[10px] text-[#140F0C]/45 mt-1">${isEs ? 'Usamos tus datos solo para responder a tu solicitud.' : 'We use your details only to reply to your request.'} <a href="./privacy.html?lang=${lang}" class="underline hover:text-[#9A7434]">${isEs ? 'Privacidad' : 'Privacy'}</a> · <a href="./terms.html?lang=${lang}" class="underline hover:text-[#9A7434]">${isEs ? 'Términos' : 'Terms'}</a></p>
              ${page.slug === 'corporate-events' ? `<p class="text-xs font-semibold text-[#9A7434] mt-2">${isEs ? 'Grupos de más de 13: pregunta por chárters multi-yate.' : 'Groups over 13: ask about multi-yacht charters.'}</p>` : ''}

              <form id="lp-form" class="mt-5 space-y-3.5">
                <input type="hidden" name="occasion" value="${copy.navLabel}" />
                <input type="hidden" name="language" value="${lang}" />
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input type="text" name="name" required placeholder="${isEs ? 'Tu Nombre Completo' : 'Full Name'}" class="bg-[#FAF6EE] border border-[#D8A96B]/25 rounded-xl px-3.5 py-2.5 text-xs text-[#140F0C] placeholder-[#9C8772] focus:outline-none focus:border-[#D8A96B]" />
                  <input type="tel" name="phone" required placeholder="${isEs ? 'Teléfono / WhatsApp' : 'Phone / WhatsApp'}" class="bg-[#FAF6EE] border border-[#D8A96B]/25 rounded-xl px-3.5 py-2.5 text-xs text-[#140F0C] placeholder-[#9C8772] focus:outline-none focus:border-[#D8A96B]" />
                </div>
                ${
                  isMgmt
                    ? `
                <input type="email" name="email" required placeholder="${isEs ? 'Correo Electrónico' : 'Email Address'}" class="w-full ${inputCls}" />
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input type="text" name="vesselMakeModel" placeholder="${isEs ? 'Marca / Modelo de tu embarcación' : 'Vessel Make / Model'}" class="${inputCls}" />
                  <input type="text" name="vesselLength" placeholder="${isEs ? 'Eslora (ej. 65 pies)' : 'Vessel Length (e.g. 65 FT)'}" class="${inputCls}" />
                </div>
                <input type="text" name="currentMarina" placeholder="${isEs ? 'Marina / muelle actual' : 'Current Marina / Slip'}" class="w-full ${inputCls}" />
                <select name="servicesInterest" class="w-full ${inputCls}">
                  <option value="">${isEs ? 'Servicios de interés…' : 'Services interested in…'}</option>
                  <option value="Silver">${isEs ? 'Silver — Cuidado y concierge' : 'Silver — Care & concierge'}</option>
                  <option value="Gold">${isEs ? 'Gold — Chárter + mantenimiento' : 'Gold — Charter + maintenance'}</option>
                  <option value="Platinum">${isEs ? 'Platinum — Gestión total VIP' : 'Platinum — White-glove full turnkey'}</option>
                  <option value="Not sure yet">${isEs ? 'Aún no estoy seguro' : 'Not sure yet'}</option>
                </select>
                <textarea name="notes" rows="3" placeholder="${isEs ? 'Cuéntanos de tu embarcación y qué necesitas...' : 'Tell us about your vessel and what you need...'}" class="w-full ${inputCls}"></textarea>`
                    : `
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input type="email" name="email" required placeholder="${isEs ? 'Correo Electrónico' : 'Email Address'}" class="${inputCls}" />
                  <input type="date" name="preferredDate" required aria-label="${isEs ? 'Fecha preferida' : 'Preferred date'}" class="${inputCls}" />
                </div>
                <select name="vesselInterest" class="w-full ${inputCls}">
                  ${vesselDefaultNotSure ? `<option value="Not sure yet" selected>${isEs ? 'Aún no estoy seguro' : 'Not sure yet'}</option>` : ''}
                  ${FLEET.map((v) => `<option value="${v.name}">${v.name} (${isEs ? 'Desde' : 'From'} $${v.price.toLocaleString()})</option>`).join('')}
                </select>
                <textarea name="notes" rows="3" placeholder="${isEs ? 'Cuéntanos invitados estimados, horario ideal o extras...' : 'Estimated guest count, ideal schedule, catering or extras...'}" class="w-full ${inputCls}"></textarea>`
                }
                <button type="submit" class="w-full py-3 rounded-full bg-[#D8A96B] hover:bg-[#F3D9AD] text-[#140F0C] font-semibold text-sm transition-colors">
                  ${isEs ? 'Enviar Solicitud a One Marine' : 'Request Availability & Quote'}
                </button>
              </form>

              <div id="lp-form-done" class="hidden mt-5 p-5 rounded-2xl bg-[#FAF6EE] border border-[#D8A96B]/40 space-y-3 text-xs text-[#140F0C]">
                <div class="font-semibold text-[#9A7434]">${isEs ? '¡Solicitud recibida!' : 'Request Logged!'}</div>
                <p id="lp-done-summary" class="text-[#140F0C]/65"></p>
                <a id="lp-done-wa" href="${waUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#D8A96B] text-[#140F0C] font-semibold">
                  <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
                  <span>${isEs ? 'Abrir en WhatsApp Ahora' : 'Continue on WhatsApp Now'}</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <!-- ALL 6 MIAMI EXPERIENCE LINKS + FOOTER -->
        <section class="bg-[#FAF6EE] py-16">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-[11px] uppercase tracking-[0.26em] text-[#9A7434] font-semibold mb-4">${isEs ? 'Explorar Otras Experiencias en Miami' : 'Explore All Miami Experiences'}</div>
            <div class="flex flex-wrap gap-2.5">
              <a href="./index.html?lang=${lang}" class="px-4 py-2 rounded-full border border-[#D8A96B]/30 bg-white text-xs text-[#140F0C] hover:border-[#D8A96B]">${isEs ? '← Toda la Flota' : '← Full 9-Yacht Fleet'}</a>
              ${LANDING_PAGE_ORDER.map((key) => {
                const p = LANDING_PAGES[key];
                const lbl = isEs ? p.es.navLabel : p.en.navLabel;
                return `<a href="${p.href}?lang=${lang}" class="px-4 py-2 rounded-full border ${key === page.slug ? 'border-[#D8A96B] bg-[#D8A96B] text-[#140F0C] font-semibold' : 'border-[#D8A96B]/25 bg-white text-[#140F0C]/65 hover:border-[#D8A96B] hover:text-[#140F0C]'} text-xs transition-colors">${lbl}</a>`;
              }).join('')}
              <a href="./review.html?lang=${lang}" class="px-4 py-2 rounded-full border border-[#D8A96B]/30 bg-white text-xs text-[#9A7434] hover:border-[#D8A96B]">★ ${isEs ? 'Dejar Reseña' : 'Leave a Review'}</a>
            </div>
          </div>
        </section>
      </main>

      <footer class="bg-[#140F0C] text-[#FAF3E8] py-10 border-t border-[#D8A96B]/20 text-center text-xs text-[#9C8772]">
        <div class="max-w-7xl mx-auto px-4 space-y-2">
          <div class="font-display text-2xl font-semibold tracking-[0.2em] text-[#F3D9AD]">ONE MARINE</div>
          <p>Miami Beach · Regal · Sea Isle Marina · 645-400-5499 · info@onemarinemiami.com</p>
          <p><a href="./privacy.html?lang=${lang}" class="hover:text-[#F3D9AD] underline">${isEs ? 'Privacidad' : 'Privacy'}</a> · <a href="./terms.html?lang=${lang}" class="hover:text-[#F3D9AD] underline">${isEs ? 'Términos' : 'Terms'}</a></p>
        </div>
      </footer>
    `;

    document.getElementById('lp-lang-toggle')?.addEventListener('click', () => {
      lang = lang === 'en' ? 'es' : 'en';
      const url = new URL(window.location.href);
      url.searchParams.set('lang', lang);
      window.history.replaceState(null, '', url);
      render();
    });

    document.getElementById('lp-mob-btn')?.addEventListener('click', () => {
      document.getElementById('lp-mob-menu')?.classList.toggle('hidden');
    });

    document.querySelectorAll('.lp-faq-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.faqIdx);
        openFaqIdx = openFaqIdx === idx ? -1 : idx;
        render();
      });
    });

    document.getElementById('lp-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const data = Object.fromEntries(fd.entries());
      await postNetlifyForm('landing-page-inquiry', data);
      const ownerNotes = isMgmt
        ? [
            data.vesselMakeModel && `Vessel: ${data.vesselMakeModel}`,
            data.vesselLength && `Length: ${data.vesselLength}`,
            data.currentMarina && `Marina/slip: ${data.currentMarina}`,
            data.servicesInterest && `Services: ${data.servicesInterest}`,
            data.notes,
          ]
            .filter(Boolean)
            .join(' · ')
        : data.notes || '';
      await submitCrmLead({
        formName: 'landing-page-inquiry',
        sourcePage: `${page.slug}.html`,
        occasion: copy.navLabel,
        vessel: isMgmt ? data.vesselMakeModel || '' : data.vesselInterest || '',
        date: data.preferredDate || '',
        name: data.name || '',
        phone: data.phone || '',
        email: data.email || '',
        notes: ownerNotes,
        language: lang,
      });
      const waText = isMgmt
        ? `${copy.whatsappText}\n• Vessel: ${data.vesselMakeModel || '-'} ${data.vesselLength || ''}\n• Marina/slip: ${data.currentMarina || '-'}\n• Services: ${data.servicesInterest || '-'}\n• Name: ${data.name} | ${data.phone}\n• Notes: ${data.notes || '-'}`
        : `${copy.whatsappText}\n• Yacht: ${data.vesselInterest}\n• Date: ${data.preferredDate || 'Flexible'}\n• Name: ${data.name} | ${data.phone}\n• Notes: ${data.notes || '-'}`;
      const doneBox = document.getElementById('lp-form-done');
      document.getElementById('lp-done-summary').textContent = isEs
        ? `Gracias, ${data.name}. Recibimos tu solicitud para ${copy.navLabel}${isMgmt ? '' : ` (${data.vesselInterest})`}.`
        : `Thank you, ${data.name}. Request logged for ${copy.navLabel}${isMgmt ? '' : ` (${data.vesselInterest})`}.`;
      document.getElementById('lp-done-wa').href = `https://wa.me/16454005499?text=${encodeURIComponent(waText)}`;
      e.target.classList.add('hidden');
      doneBox?.classList.remove('hidden');
    });

    // Below-fold photos decode only as they near the viewport (iOS image
    // memory budget — see src/lib/lazyImages.js). Hero stays eager.
    gateImages(app);
    initLuxuryScroll();
    refreshIcons();
    // Palette options live inside the header menu; re-mount after every
    // re-render (language toggle / FAQ wipe the header DOM).
    initThemeSwitcher();
  };

  render();
  installGlobalClickTracking(slug);
}

window.addEventListener('DOMContentLoaded', renderLandingPage);

// bfcache restore can serve a stale build (frozen JS/DOM from before a deploy).
// Force a fresh load so the page always runs the current code.
window.addEventListener('pageshow', (e) => {
  if (e.persisted) window.location.reload();
});
