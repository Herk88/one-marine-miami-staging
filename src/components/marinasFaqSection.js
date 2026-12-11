import { FLEET, MARINAS, FAQS } from '../data/catalog.js';
import { gateImages } from '../lib/lazyImages.js';

export function renderMarinasAndFaq({ state, onJumpToMarina, refreshIcons }) {
  const isEs = state.lang === 'es';
  const wrap = document.getElementById('marina-cards');
  wrap.innerHTML = '';

  MARINAS.forEach((m) => {
    const count = FLEET.filter((f) => f.marina === m.name).length;
    const card = document.createElement('div');
    card.className = 'bg-white border border-[#D8A96B]/20 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#D8A96B]/55 transition-colors';
    card.innerHTML = `
      <div>
        <div class="relative h-48 overflow-hidden">
          <img data-src="${m.img}" loading="lazy" decoding="async" alt="${m.name}" class="w-full h-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent"></div>
          <span class="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#D8A96B] text-[#140F0C] text-[11px] font-semibold">
            ${count} ${isEs ? (count > 1 ? 'Yates' : 'Yate') : count > 1 ? 'Yachts' : 'Yacht'}
          </span>
          <span class="absolute bottom-3 left-3 right-3 text-[11px] text-[#FAF3E8]/90 font-medium">${isEs ? m.tagEs : m.tag}</span>
        </div>
        <div class="p-5">
          <h3 class="font-luxury text-2xl sm:text-3xl font-medium text-[#140F0C]">${m.name}</h3>
          <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(m.name + ' ' + m.address)}" target="_blank" rel="noopener noreferrer" class="text-xs text-[#9A7434] mt-1 flex items-center gap-1.5 hover:underline">
            <i data-lucide="map-pin" class="w-3.5 h-3.5 shrink-0"></i>
            <span>${m.address} · ${isEs ? 'Cómo llegar' : 'Directions'}</span>
          </a>
          <p class="text-xs text-[#140F0C]/60 mt-3 leading-relaxed">${isEs ? m.descEs : m.desc}</p>
        </div>
      </div>
      <div class="px-5 pb-5 pt-3 border-t border-[#D8A96B]/15">
        <button type="button" data-jump-marina="${m.name}" class="jump-marina-btn text-xs font-semibold text-[#140F0C] hover:text-[#9A7434] inline-flex items-center gap-1.5">
          <span>${isEs ? `Ver Yates en ${m.name}` : `View Yachts at ${m.name}`}</span>
          <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
        </button>
      </div>
    `;
    wrap.appendChild(card);
  });

  wrap.querySelectorAll('.jump-marina-btn').forEach((btn) => {
    btn.addEventListener('click', () => onJumpToMarina(btn.dataset.jumpMarina));
  });

  // Minimalist hairline-divided FAQ accordion with champagne accents
  const faqList = document.getElementById('faq-list');
  if (faqList) {
    faqList.innerHTML = FAQS.map(
      (f, idx) => `
      <details class="faq-divider py-5 group" ${idx === 0 ? 'open' : ''}>
        <summary class="cursor-pointer list-none flex items-center justify-between gap-4 font-medium text-sm sm:text-base text-[#140F0C] hover:text-[#9A7434] transition-colors">
          <span>${isEs ? f.qEs : f.q}</span>
          <i data-lucide="chevron-down" class="w-4 h-4 text-[#9A7434]/70 shrink-0 group-open:rotate-180 group-open:text-[#9A7434] transition-transform"></i>
        </summary>
        <p class="mt-3 text-xs sm:text-sm text-[#140F0C]/65 leading-relaxed pr-6">${isEs ? f.aEs : f.a}</p>
      </details>
    `
    ).join('');
  }

  gateImages(wrap);
  refreshIcons();
}
