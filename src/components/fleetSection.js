import { FLEET } from '../data/catalog.js';
import { I18N } from '../data/i18n.js';
import { filterFleet } from '../lib/pricing.js';

export function renderFleetSection({
  state,
  onInspect3D,
  onBookVessel,
  onOpenGallery,
  refreshIcons,
}) {
  const grid = document.getElementById('fleet-grid');
  const countEl = document.getElementById('fleet-count');
  const t = I18N[state.lang];

  const filtered = filterFleet(FLEET, {
    marina: state.marinaFilter,
    price: state.priceFilter,
    length: state.lengthFilter,
    sort: state.fleetSort,
  });

  countEl.textContent = filtered.length;
  grid.innerHTML = '';

  if (filtered.length === 0) {
    const emptyMsg =
      state.lang === 'es'
        ? 'Ningún yate coincide con esta combinación. Prueba restablecer los filtros.'
        : 'No vessels match this combination. Try resetting filters.';
    grid.innerHTML = `<div class="col-span-full text-center py-16 bg-[#1C1510] border border-[#D8A96B]/20 rounded-xl text-white/60 text-sm">${emptyMsg}</div>`;
    return;
  }

  const isEs = state.lang === 'es';
  const fromLabel = isEs ? 'DESDE' : 'CHARTER FROM';
  const lenLabel = isEs ? 'ESLORA' : 'LENGTH';
  const capLabel = isEs ? 'CAPACIDAD' : 'CAPACITY';
  const guestsVal = isEs ? '13 Invitados' : '13 Guests';
  const photosLabel = isEs ? 'fotos' : 'photos';

  // Showcase 105FT Dominator Senay as a 21:9 Flagship Panorama when viewing unfiltered / multi-vessel grid
  const ordered = [...filtered];
  const flagshipIdx = ordered.findIndex((v) => v.id === '105ft-dominator-senay');
  if (flagshipIdx > 0 && ordered.length > 2) {
    const [flagship] = ordered.splice(flagshipIdx, 1);
    ordered.unshift(flagship);
  }

  ordered.forEach((v, idx) => {
    const isFlagshipSpan = idx === 0 && v.id === '105ft-dominator-senay' && ordered.length > 2;
    const card = document.createElement('article');
    card.className = `${
      isFlagshipSpan ? 'lg:col-span-2 min-h-[420px] sm:min-h-[490px]' : 'min-h-[390px] sm:min-h-[440px]'
    } relative rounded-xl overflow-hidden border border-[#D8A96B]/20 hover:border-[#D8A96B]/65 transition-all duration-500 group bg-[#1C1510] flex flex-col justify-between`;

    const hi = isEs ? v.highlightEs : v.highlight;

    card.innerHTML = `
      <img src="${v.img}" alt="${v.name}" class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 cursor-pointer open-gallery-trigger" data-gallery="${v.id}" loading="lazy" />
      <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#140F0C] via-[#140F0C]/55 to-black/25"></div>

      <!-- Top Meta Bar -->
      <div class="relative z-10 p-5 sm:p-6 flex items-center justify-between gap-2">
        <span class="px-3.5 py-1 rounded-full bg-[#140F0C]/75 backdrop-blur-md border border-[#D8A96B]/30 text-[10px] uppercase tracking-[0.2em] font-medium text-[#F3D9AD]">${v.marina}</span>
        <button type="button" data-gallery="${v.id}" class="open-gallery-btn px-3 py-1 rounded-full bg-[#140F0C]/70 backdrop-blur-md border border-white/15 text-[10px] uppercase tracking-[0.14em] text-[#FAF3E8]/85 hover:border-[#D8A96B] hover:text-[#F3D9AD] transition-colors inline-flex items-center gap-1.5">
          <i data-lucide="camera" class="w-3 h-3 text-[#D8A96B]"></i>
          <span>${v.photos.length} ${photosLabel}</span>
        </button>
      </div>

      <!-- Bottom Dark-Overlay Editorial Details -->
      <div class="relative z-10 p-5 sm:p-7 mt-auto">
        ${
          isFlagshipSpan
            ? `<div class="text-[10px] uppercase tracking-[0.28em] text-[#D8A96B] font-semibold mb-1">${
                isEs ? 'Buque Insignia de la Flota' : 'Fleet Flagship Superyacht'
              }</div>`
            : ''
        }
        <h3 class="font-luxury ${isFlagshipSpan ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-4xl'} font-normal text-[#FAF3E8] leading-none">
          ${v.name}
        </h3>
        <p class="text-xs sm:text-sm text-white/70 mt-2 line-clamp-1">${hi}</p>

        <!-- 3-Column Hairline Specs -->
        <div class="grid grid-cols-3 gap-3 border-y border-white/15 py-3 my-4 text-xs">
          <div>
            <div class="text-[9px] uppercase tracking-[0.18em] text-white/50">${lenLabel}</div>
            <div class="font-medium text-[#FAF3E8] mt-0.5">${v.length} FT</div>
          </div>
          <div>
            <div class="text-[9px] uppercase tracking-[0.18em] text-white/50">${capLabel}</div>
            <div class="font-medium text-[#FAF3E8] mt-0.5">${guestsVal}</div>
          </div>
          <div>
            <div class="text-[9px] uppercase tracking-[0.18em] text-white/50">${fromLabel}</div>
            <div class="font-luxury text-lg sm:text-xl font-medium text-[#F3D9AD] leading-tight">$${v.price.toLocaleString()}</div>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-4 text-xs">
            <button type="button" data-gallery="${v.id}" class="open-gallery-btn font-medium text-white/75 hover:text-[#F3D9AD] transition-colors inline-flex items-center gap-1.5">
              <i data-lucide="images" class="w-3.5 h-3.5 text-[#D8A96B]"></i>
              <span>${t.btn_photos}</span>
            </button>
            <button type="button" data-inspect="${v.id}" class="inspect-3d-btn font-medium text-[#D8A96B] hover:text-[#FAF3E8] transition-colors inline-flex items-center gap-1.5">
              <i data-lucide="eye" class="w-3.5 h-3.5"></i>
              <span>${t.btn_3d}</span>
            </button>
          </div>
          <button type="button" data-book="${v.id}" class="book-vessel-btn py-2.5 px-5 rounded-full text-[11px] uppercase tracking-[0.14em] font-semibold bg-[#FAF3E8] text-[#140F0C] hover:bg-[#D8A96B] transition-colors inline-flex items-center gap-1.5">
            <span>${t.btn_customize}</span>
            <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
          </button>
        </div>
      </div>
    `;

    grid.appendChild(card);
  });

  grid.querySelectorAll('.open-gallery-trigger, .open-gallery-btn').forEach((el) => {
    el.addEventListener('click', () => {
      const v = FLEET.find((f) => f.id === el.dataset.gallery);
      if (v) onOpenGallery(v.name, `${v.marina} · ${v.length} ft · ${v.photos.length} Photos`, v.photos);
    });
  });

  grid.querySelectorAll('.inspect-3d-btn').forEach((btn) => {
    btn.addEventListener('click', () => onInspect3D(btn.dataset.inspect));
  });

  grid.querySelectorAll('.book-vessel-btn').forEach((btn) => {
    btn.addEventListener('click', () => onBookVessel(btn.dataset.book));
  });

  refreshIcons();
}

export function updateFleetFilterPills(state) {
  document.querySelectorAll('.marina-filter-btn').forEach((btn) => {
    const active = btn.dataset.marina === state.marinaFilter;
    btn.className = active
      ? 'marina-filter-btn pb-1 text-xs uppercase tracking-[0.14em] font-semibold text-[#F3D9AD] border-b-2 border-[#D8A96B]'
      : 'marina-filter-btn pb-1 text-xs uppercase tracking-[0.14em] font-medium text-white/55 hover:text-white border-b-2 border-transparent';
  });
  document.querySelectorAll('.price-filter-btn').forEach((btn) => {
    const active = btn.dataset.price === state.priceFilter;
    btn.className = active
      ? 'price-filter-btn pb-0.5 font-semibold text-[#F3D9AD] border-b-2 border-[#D8A96B]'
      : 'price-filter-btn pb-0.5 text-white/55 hover:text-white border-b-2 border-transparent';
  });
  document.querySelectorAll('.length-filter-btn').forEach((btn) => {
    const active = btn.dataset.length === state.lengthFilter;
    btn.className = active
      ? 'length-filter-btn pb-0.5 font-semibold text-[#F3D9AD] border-b-2 border-[#D8A96B]'
      : 'length-filter-btn pb-0.5 text-white/55 hover:text-white border-b-2 border-transparent';
  });
}
