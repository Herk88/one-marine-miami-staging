import { FLEET } from '../data/catalog.js';
import { I18N } from '../data/i18n.js';
import { filterFleet } from '../lib/pricing.js';
import { gateImages } from '../lib/lazyImages.js';

// Only the first few yacht cards render (and decode photos) up front; the
// rest render on tap. Decoding all 9 full-size fleet photos at load — on top
// of tiles, add-ons, reviews, marinas and the hero video — blows the iOS
// decoded-image memory budget and paints black voids on iPhone.
const FLEET_INITIAL_COUNT = 4;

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

  grid.innerHTML = '';

  const isCarousel = (state.fleetView || 'carousel') === 'carousel';
  grid.className = isCarousel
    ? 'luxury-rail flex overflow-x-auto snap-x snap-mandatory gap-3 sm:gap-5 pb-4'
    : 'grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5';

  const arrowsEl = document.getElementById('fleet-arrows');
  if (arrowsEl) {
    arrowsEl.classList.toggle('hidden', !isCarousel);
    arrowsEl.classList.toggle('sm:inline-flex', isCarousel);
  }
  const viewToggle = document.getElementById('fleet-view-toggle');
  if (viewToggle) {
    viewToggle.textContent = isCarousel ? t.fleet_view_grid || 'Grid View' : t.fleet_view_carousel || 'Carousel View';
  }

  if (filtered.length === 0) {
    countEl.textContent = '0';
    const totalEl0 = document.getElementById('fleet-total');
    if (totalEl0) totalEl0.textContent = '0';
    document.getElementById('fleet-show-all-wrap')?.remove();
    const emptyMsg =
      state.lang === 'es'
        ? 'Ningún yate coincide con esta combinación.'
        : 'No vessels match this combination.';
    const resetLabel = state.lang === 'es' ? 'Restablecer filtros' : 'Reset filters';
    grid.innerHTML = `<div class="w-full col-span-full text-center py-14 bg-white border border-black/5 rounded-xl text-[#140F0C]/60 text-sm">
      <p>${emptyMsg}</p>
      <button type="button" class="fleet-reset-filters-btn mt-4 px-6 py-3 rounded-full border border-black/15 bg-white text-[#140F0C] hover:bg-[#D8A96B] font-semibold text-xs uppercase tracking-[0.16em] transition-colors">${resetLabel}</button>
    </div>`;
    return;
  }

  const isEs = state.lang === 'es';
  const fromLabel = isEs ? 'DESDE' : 'FROM (4H)';
  const lenLabel = isEs ? 'ESLORA' : 'LENGTH';
  const capLabel = isEs ? 'CAPACIDAD' : 'USCG MAX';
  const guestsVal = isEs ? '13 Invitados' : '13 Guests';
  const photosLabel = isEs ? 'fotos' : 'photos';

  const ordered = [...filtered];
  const isDefaultView =
    state.marinaFilter === 'all' &&
    state.priceFilter === 'all' &&
    state.lengthFilter === 'all' &&
    state.fleetSort === 'featured';
  const flagshipIdx = ordered.findIndex((v) => v.id === '105ft-dominator-senay');
  if (isDefaultView && flagshipIdx > 0 && ordered.length > 2) {
    const [flagship] = ordered.splice(flagshipIdx, 1);
    ordered.unshift(flagship);
  }

  const expanded = !!state.fleetExpanded;
  const visible = expanded ? ordered : ordered.slice(0, FLEET_INITIAL_COUNT);

  // "Showing X of Y" must match what is actually rendered.
  countEl.textContent = visible.length;
  const totalEl = document.getElementById('fleet-total');
  if (totalEl) totalEl.textContent = filtered.length;

  visible.forEach((v) => {
    const card = document.createElement('article');
    card.className = `${
      isCarousel ? 'w-[calc((100%-0.75rem)/2)] sm:w-[320px] lg:w-[calc((100%-3.75rem)/4)] shrink-0 snap-start' : ''
    } ed-fleet-card min-h-[340px] sm:min-h-[440px] relative rounded-3xl overflow-hidden shadow-xl shadow-black/10 group bg-[#140F0C] flex flex-col justify-between`;

    const hi = isEs ? v.highlightEs : v.highlight;

    card.innerHTML = `
      <img data-src="${v.img}" loading="lazy" decoding="async" alt="${v.name}" class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 cursor-pointer open-gallery-trigger" data-gallery="${v.id}" />
      <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"></div>

      <div class="relative z-10 p-3 sm:p-5 flex items-center justify-between gap-2">
        ${v.id === '105ft-dominator-senay' ? `<span class="px-3 py-1.5 rounded-full bg-[#D8A96B] text-[#140F0C] text-[10px] uppercase tracking-[0.14em] font-bold">${isEs ? 'Destacado' : 'Featured'}</span>` : '<span></span>'}
        <button type="button" data-gallery="${v.id}" class="open-gallery-btn px-2.5 py-1.5 rounded-full bg-black/45 backdrop-blur-md text-[9px] sm:text-[10px] uppercase tracking-[0.12em] text-[#FAF3E8]/90 hover:text-[#F3D9AD] transition-colors inline-flex items-center gap-1.5 shrink-0">
          <i data-lucide="camera" class="w-3 h-3 text-[#D8A96B]"></i>
          <span>${v.photos.length} ${photosLabel}</span>
        </button>
      </div>

      <div class="relative z-10 p-3.5 sm:p-6 mt-auto">
        <h3 class="font-luxury text-[22px] sm:text-4xl font-normal text-[#FAF3E8] leading-[1.05]">${v.name}</h3>
        <p class="text-[9px] sm:text-[11px] uppercase tracking-[0.14em] text-white/75 mt-2">${v.length} FT · ${guestsVal} · ${v.marina}</p>
        <div class="flex items-end justify-between gap-2 mt-4">
          <div>
            <div class="text-[9px] uppercase tracking-[0.2em] text-white/55">${fromLabel}</div>
            <div class="font-luxury text-xl sm:text-3xl font-medium text-[#F3D9AD] leading-tight">$${v.price.toLocaleString()}</div>
          </div>
          <button type="button" data-book="${v.id}" class="book-vessel-btn min-h-[44px] px-3 sm:px-5 rounded-full text-[10px] sm:text-[11px] uppercase tracking-[0.1em] font-semibold bg-[#D8A96B] text-[#140F0C] hover:bg-[#F3D9AD] transition-colors inline-flex items-center gap-1.5 shadow-lg shrink-0">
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
      if (v) onOpenGallery(v.name, `${v.marina} · ${v.length} ft · ${v.photos.length} ${isEs ? 'Fotos' : 'Photos'}`, v.photos, v);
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
      <button type="button" class="fleet-show-all-btn px-6 py-3 rounded-full border border-black/15 bg-white text-[#140F0C] hover:bg-[#D8A96B] hover:text-[#140F0C] font-semibold text-xs uppercase tracking-[0.16em] transition-colors inline-flex items-center gap-2">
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
      ? 'marina-filter-btn pb-1 text-xs uppercase tracking-[0.14em] font-semibold text-[#9A7434] border-b-2 border-[#D8A96B]'
      : 'marina-filter-btn pb-1 text-xs uppercase tracking-[0.14em] font-medium text-[#140F0C]/50 hover:text-[#140F0C] border-b-2 border-transparent';
  });
  document.querySelectorAll('.price-filter-btn').forEach((btn) => {
    const active = btn.dataset.price === state.priceFilter;
    btn.className = active
      ? 'price-filter-btn pb-0.5 font-semibold text-[#9A7434] border-b-2 border-[#D8A96B]'
      : 'price-filter-btn pb-0.5 text-[#140F0C]/50 hover:text-[#140F0C] border-b-2 border-transparent';
  });
  document.querySelectorAll('.length-filter-btn').forEach((btn) => {
    const active = btn.dataset.length === state.lengthFilter;
    btn.className = active
      ? 'length-filter-btn pb-0.5 font-semibold text-[#9A7434] border-b-2 border-[#D8A96B]'
      : 'length-filter-btn pb-0.5 text-[#140F0C]/50 hover:text-[#140F0C] border-b-2 border-transparent';
  });
}
