import { FLEET } from '../data/catalog.js';
import { I18N } from '../data/i18n.js';
import { filterFleet } from '../lib/pricing.js';
import { gateImages } from '../lib/lazyImages.js';

// Only the first few yacht cards render (and decode photos) up front; the
// rest render on tap. Decoding all 9 full-size fleet photos at load — on top
// of tiles, add-ons, reviews, marinas and the hero video — blows the iOS
// decoded-image memory budget and paints black voids on iPhone.
const FLEET_INITIAL_COUNT = 3;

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

  const isCarousel = (state.fleetView || 'carousel') === 'carousel';
  grid.className = isCarousel
    ? 'luxury-rail flex overflow-x-auto snap-x snap-mandatory gap-5 pb-4'
    : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6';

  const arrowsEl = document.getElementById('fleet-arrows');
  if (arrowsEl) {
    arrowsEl.classList.toggle('hidden', !isCarousel);
    arrowsEl.classList.toggle('sm:inline-flex', isCarousel);
  }
  const viewToggle = document.getElementById('fleet-view-toggle');
  if (viewToggle) {
    viewToggle.textContent = isCarousel ? t.fleet_view_grid || 'Show All 9' : t.fleet_view_carousel || 'Carousel View';
  }

  if (filtered.length === 0) {
    document.getElementById('fleet-show-all-wrap')?.remove();
    const emptyMsg =
      state.lang === 'es'
        ? 'Ningún yate coincide con esta combinación. Prueba restablecer los filtros.'
        : 'No vessels match this combination. Try resetting filters.';
    grid.innerHTML = `<div class="w-full col-span-full text-center py-14 bg-[#1C1510] border border-[#D8A96B]/20 rounded-xl text-white/60 text-sm">${emptyMsg}</div>`;
    return;
  }

  const isEs = state.lang === 'es';
  const fromLabel = isEs ? 'DESDE' : 'FROM (4H)';
  const lenLabel = isEs ? 'ESLORA' : 'LENGTH';
  const capLabel = isEs ? 'CAPACIDAD' : 'USCG MAX';
  const guestsVal = isEs ? '13 Invitados' : '13 Guests';
  const photosLabel = isEs ? 'fotos' : 'photos';

  const ordered = [...filtered];
  const flagshipIdx = ordered.findIndex((v) => v.id === '105ft-dominator-senay');
  if (flagshipIdx > 0 && ordered.length > 2) {
    const [flagship] = ordered.splice(flagshipIdx, 1);
    ordered.unshift(flagship);
  }

  const expanded = !!state.fleetExpanded;
  const visible = expanded ? ordered : ordered.slice(0, FLEET_INITIAL_COUNT);

  visible.forEach((v) => {
    const card = document.createElement('article');
    card.className = `${
      isCarousel ? 'w-[84vw] sm:w-[390px] lg:w-[410px] shrink-0 snap-start' : ''
    } min-h-[370px] sm:min-h-[400px] relative rounded-2xl overflow-hidden border border-[#D8A96B]/20 hover:border-[#D8A96B]/65 transition-all duration-500 group bg-[#1C1510] flex flex-col justify-between`;

    const hi = isEs ? v.highlightEs : v.highlight;

    card.innerHTML = `
      <img data-src="${v.img}" loading="lazy" decoding="async" alt="${v.name}" class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 cursor-pointer open-gallery-trigger" data-gallery="${v.id}" />
      <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#140F0C] via-[#140F0C]/55 to-black/25"></div>

      <!-- Top Meta Bar -->
      <div class="relative z-10 p-5 flex items-center justify-between gap-2">
        <span class="px-3 py-1 rounded-full bg-[#140F0C]/75 backdrop-blur-md border border-[#D8A96B]/30 text-[10px] uppercase tracking-[0.2em] font-medium text-[#F3D9AD]">${v.marina}</span>
        <button type="button" data-gallery="${v.id}" class="open-gallery-btn px-3 py-1 rounded-full bg-[#140F0C]/70 backdrop-blur-md border border-white/15 text-[10px] uppercase tracking-[0.14em] text-[#FAF3E8]/85 hover:border-[#D8A96B] hover:text-[#F3D9AD] transition-colors inline-flex items-center gap-1.5">
          <i data-lucide="camera" class="w-3 h-3 text-[#D8A96B]"></i>
          <span>${v.photos.length} ${photosLabel}</span>
        </button>
      </div>

      <!-- Bottom Dark-Overlay Editorial Details -->
      <div class="relative z-10 p-5 sm:p-6 mt-auto">
        <h3 class="font-luxury text-3xl sm:text-4xl font-normal text-[#FAF3E8] leading-none">
          ${v.name}
        </h3>
        <p class="text-xs text-white/70 mt-1.5 line-clamp-1">${hi}</p>

        <!-- 3-Column Scannable Hairline Specs -->
        <div class="grid grid-cols-3 gap-2 border-y border-white/15 py-2.5 my-3.5 text-xs">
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

        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-3 text-xs">
            <button type="button" data-gallery="${v.id}" class="open-gallery-btn font-medium text-white/80 hover:text-[#F3D9AD] transition-colors inline-flex items-center gap-1">
              <i data-lucide="images" class="w-3.5 h-3.5 text-[#D8A96B]"></i>
              <span>${t.btn_photos}</span>
            </button>
            <button type="button" data-inspect="${v.id}" class="inspect-3d-btn font-medium text-[#D8A96B] hover:text-[#FAF3E8] transition-colors inline-flex items-center gap-1">
              <i data-lucide="eye" class="w-3.5 h-3.5"></i>
              <span>${t.btn_3d}</span>
            </button>
          </div>
          <button type="button" data-book="${v.id}" class="book-vessel-btn py-2 px-4 rounded-full text-[11px] uppercase tracking-[0.12em] font-semibold bg-[#D8A96B] text-[#140F0C] hover:bg-[#F3D9AD] transition-colors inline-flex items-center gap-1.5 shadow-lg">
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

  // Show all / show fewer — renders the remaining yacht cards on tap so
  // their photos only decode when the visitor asks for them.
  document.getElementById('fleet-show-all-wrap')?.remove();
  if (ordered.length > FLEET_INITIAL_COUNT) {
    const wrap = document.createElement('div');
    wrap.id = 'fleet-show-all-wrap';
    wrap.className = 'mt-2 flex justify-center';
    const label = expanded
      ? isEs
        ? 'Ver menos yates'
        : 'Show fewer yachts'
      : isEs
        ? `Ver los ${ordered.length} yates`
        : `Show all ${ordered.length} yachts`;
    wrap.innerHTML = `
      <button type="button" class="fleet-show-all-btn px-6 py-3 rounded-full border border-[#D8A96B]/45 bg-[#1C1510] text-[#F3D9AD] hover:bg-[#D8A96B] hover:text-[#140F0C] font-semibold text-xs uppercase tracking-[0.16em] transition-colors inline-flex items-center gap-2">
        <span>${label}</span>
        <i data-lucide="${expanded ? 'chevron-up' : 'chevron-down'}" class="w-4 h-4"></i>
      </button>`;
    grid.after(wrap);
  }

  gateImages(grid);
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
