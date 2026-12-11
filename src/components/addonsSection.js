import { ADDONS, CATERING_PLATTERS, CATERING_SIZES, FLEET } from '../data/catalog.js';
import { getEffectiveAddonPrice } from '../lib/pricing.js';
import { gateImages } from '../lib/lazyImages.js';

export function renderAddonsSection({
  state,
  onToggleAddon,
  onAddCatering,
  onOpenGallery,
  refreshIcons,
}) {
  const grid = document.getElementById('addons-grid');
  const banner = document.getElementById('addons-policy-banner');
  grid.innerHTML = '';

  const vessel = FLEET.find((f) => f.id === state.cart.vesselId) || FLEET[7];
  const isEs = state.lang === 'es';

  if (banner) {
    if (state.addonCategory === 'Catering') {
      banner.className = 'rounded-xl p-3.5 bg-white border border-[#D8A96B]/25 flex flex-wrap items-center justify-between gap-2 text-xs';
      banner.innerHTML = `
        <div>
          <strong class="text-[#9A7434]">${isEs ? 'Regla de Catering:' : 'Catering Policy:'}</strong>
          <span class="text-[#140F0C]/70">${
            isEs
              ? ' Mínimo 2 bandejas por chárter y al menos 36 horas antes de zarpar.'
              : ' Minimum 2 platters per charter, placed at least 36 hours prior to departure.'
          }</span>
        </div>
        <span class="px-3 py-1 rounded-full bg-[#D8A96B] text-[#140F0C] font-semibold">24 ${isEs ? 'Opciones' : 'Platters'}</span>
      `;
    } else {
      banner.className = 'hidden';
      banner.innerHTML = '';
    }
  }

  // Render Catering platters when 'Catering' tab is active
  if (state.addonCategory === 'Catering') {
    CATERING_PLATTERS.forEach((p) => {
      const selected = state.cart.cateringItems.find((c) => c.id === p.id);
      const activeSize = selected ? selected.sizeId : 'sm';
      const activeQty = selected ? selected.qty : 0;
      const card = document.createElement('div');
      card.className = `w-[78vw] sm:w-[320px] shrink-0 snap-start rounded-2xl overflow-hidden border transition-all flex flex-col justify-between bg-white ${
        selected ? 'border-[#D8A96B] shadow-xl' : 'border-black/5 hover:border-[#D8A96B]/55'
      }`;
      card.innerHTML = `
        <div class="relative h-52 overflow-hidden bg-[#FAF6EE]">
          <img data-src="${p.img}" loading="lazy" decoding="async" alt="${p.name}" class="w-full h-full object-cover" />
          <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-white via-transparent to-black/25"></div>
          <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/55 border border-[#D8A96B]/30 text-[#F3D9AD] text-[10px] uppercase tracking-wider font-medium">${isEs ? 'Catering' : 'Gourmet Platter'}</span>
          ${
            activeQty > 0
              ? `<span class="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-[#D8A96B] text-[#140F0C] text-[11px] font-bold">${activeQty}x</span>`
              : ''
          }
        </div>
        <div class="p-4 space-y-3 flex-1 flex flex-col justify-between">
          <div>
            <h3 class="font-luxury text-xl font-medium text-[#140F0C]">${p.name}</h3>
            <label class="block text-[11px] text-[#140F0C]/55 mt-2 mb-1">${isEs ? 'Tamaño:' : 'Serving Size:'}</label>
            <select data-catering-size="${p.id}" class="catering-size-select w-full bg-[#FAF6EE] border border-black/10 rounded-xl px-3 py-2 text-xs text-[#140F0C] focus:outline-none focus:border-[#D8A96B]">
              ${CATERING_SIZES.map(
                (s) =>
                  `<option value="${s.id}" ${s.id === activeSize ? 'selected' : ''}>${
                    isEs ? s.labelEs : s.label
                  } — $${s.price}</option>`
              ).join('')}
            </select>
          </div>
          <button type="button" data-catering-add="${p.id}" class="catering-add-btn w-full py-2.5 rounded-full text-xs font-semibold transition-colors ${
            selected ? 'bg-[#D8A96B] text-[#140F0C]' : 'bg-[#FAF6EE] border border-black/10 text-[#140F0C] hover:bg-[#D8A96B] hover:text-[#140F0C]'
          }">
            ${isEs ? '+ Agregar Bandeja' : '+ Add Platter to Charter'}
          </button>
        </div>
      `;
      grid.appendChild(card);
    });

    grid.querySelectorAll('.catering-add-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.cateringAdd;
        const sizeSelect = grid.querySelector(`.catering-size-select[data-catering-size="${id}"]`);
        onAddCatering(id, sizeSelect ? sizeSelect.value : 'sm');
      });
    });
    gateImages(grid);
    refreshIcons();
    return;
  }

  const items = ADDONS.filter((a) => state.addonCategory === 'all' || a.category === state.addonCategory);
  items.forEach((a) => {
    const inCart = state.cart.addonIds.includes(a.id);
    const eff = getEffectiveAddonPrice(vessel, a);
    const name = isEs ? a.nameEs : a.name;
    const desc = isEs ? a.descEs : a.desc;
    const catLabel =
      a.category === 'Watersports'
        ? isEs
          ? 'Deportes Acuáticos'
          : 'Watersports'
        : isEs
        ? 'Música & Concierge'
        : 'Concierge';

    let priceLine = `<span class="font-luxury text-lg font-medium text-[#9A7434]">${isEs ? 'Precio a consultar' : 'Price on request'}</span><span class="block text-[11px] text-[#140F0C]/55">${isEs ? 'Confirmado antes de reservar' : 'Confirmed before booking'}</span>`;
    if (eff.included && state.cartTouched) {
      priceLine = `<span class="text-xs font-semibold text-emerald-400">${
        isEs ? `Incluido en ${vessel.name}` : `Included on ${vessel.name}`
      }</span>`;
    } else if (eff.price !== null) {
      priceLine = `<span class="font-luxury text-2xl font-normal text-[#9A7434]">$${eff.price}</span>`;
    }

    const card = document.createElement('div');
    card.className = `w-[78vw] sm:w-[320px] shrink-0 snap-start rounded-2xl overflow-hidden border transition-all flex flex-col justify-between bg-white ${
      inCart ? 'border-[#D8A96B] shadow-xl' : 'border-black/5 hover:border-[#D8A96B]/55'
    }`;
    card.innerHTML = `
      <div>
        <div class="relative h-52 overflow-hidden bg-[#FAF6EE]">
          <img data-src="${a.img}" loading="lazy" decoding="async" alt="${name}" class="w-full h-full object-cover" />
          <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-white via-transparent to-black/25"></div>
          <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/55 border border-[#D8A96B]/30 text-[#F3D9AD] text-[10px] uppercase tracking-wider font-medium">${catLabel}</span>
          ${
            a.gallery
              ? `<button type="button" data-addon-gallery="${a.id}" class="addon-gallery-btn absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-black/55 border border-black/10 text-[10px] text-[#FAF3E8] hover:border-[#D8A96B]">${a.gallery.length} ${isEs ? 'Fotos' : 'Photos'}</button>`
              : ''
          }
        </div>
        <div class="p-4">
          <div class="mb-1">${priceLine}</div>
          <h3 class="font-luxury text-xl font-medium text-[#140F0C]">${name}</h3>
          <p class="text-xs text-[#140F0C]/60 mt-1.5 leading-relaxed">${desc}</p>
        </div>
      </div>
      <div class="px-4 pb-4 pt-3 border-t border-black/10 flex items-center justify-between gap-2">
        ${
          a.minHours > 4 && !eff.included
            ? `<span class="text-[10px] px-2.5 py-0.5 rounded-full bg-[#D8A96B]/15 border border-[#D8A96B]/30 text-[#9A7434] font-medium">${
                isEs ? 'Mínimo 6h' : '6h min'
              }</span>`
            : `<span class="text-[11px] text-white/45">${isEs ? 'Todos los chárters' : 'All charters'}</span>`
        }
        <button type="button" data-addon-toggle="${a.id}" class="addon-toggle-btn px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
      inCart ? 'bg-[#D8A96B] text-[#140F0C]' : 'bg-[#FAF6EE] border border-black/10 text-[#140F0C] hover:bg-[#D8A96B] hover:text-[#140F0C]'
    }">
          ${
            inCart
              ? isEs
                ? 'Agregado ✓'
                : 'Added ✓'
              : isEs
              ? '+ Agregar'
              : '+ Add'
          }
        </button>
      </div>
    `;
    grid.appendChild(card);
  });

  grid.querySelectorAll('.addon-toggle-btn').forEach((btn) => {
    btn.addEventListener('click', () => onToggleAddon(btn.dataset.addonToggle));
  });
  grid.querySelectorAll('.addon-gallery-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const a = ADDONS.find((x) => x.id === btn.dataset.addonGallery);
      if (a?.gallery) onOpenGallery(isEs ? a.nameEs : a.name, 'Mercedes Sprinter VIP Transfer', a.gallery);
    });
  });

  gateImages(grid);
  refreshIcons();
}
