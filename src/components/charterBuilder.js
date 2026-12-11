import { ADDONS, DURATION_LABELS, FLEET } from '../data/catalog.js';
import { calculateCharterQuote, getDefaultMultiDayEnd, getEffectiveAddonPrice } from '../lib/pricing.js';

const QUICK_TOY_IDS = ['seabob', 'floating-pool', 'waterslide', 'trampoline'];

export function renderCharterBuilder({
  state,
  onToggleAddon,
  onUpdateCateringQty,
  onFixDuration6h,
  onGoToCatering,
  refreshIcons,
}) {
  const isEs = state.lang === 'es';
  const quote = calculateCharterQuote(state.cart);
  const v = quote.vessel;

  document.getElementById('cart-vessel').value = v.id;
  const imgEl = document.getElementById('cart-vessel-img');
  if (imgEl) {
    imgEl.src = v.img;
    imgEl.alt = v.name;
  }
  const titleEl = document.getElementById('cart-vessel-title');
  if (titleEl) titleEl.textContent = v.name;
  document.getElementById('cart-vessel-meta').textContent = `${v.marina} · ${v.length} ft · ${
    isEs ? `Hasta ${v.guests} invitados` : `Up to ${v.guests} guests`
  }`;

  const headerTotalEl = document.getElementById('cart-header-total');
  if (headerTotalEl) headerTotalEl.textContent = `$${quote.finalTotal.toLocaleString()}`;
  const stickyNameEl = document.getElementById('sticky-vessel-name');
  if (stickyNameEl) stickyNameEl.textContent = v.name;
  const stickyTotalEl = document.getElementById('sticky-total-price');
  if (stickyTotalEl) {
    stickyTotalEl.textContent = `${isEs ? 'Est.' : 'Est.'} $${quote.finalTotal.toLocaleString()} · ${v.marina}`;
  }

  const dateInput = document.getElementById('cart-date');
  dateInput.value = state.cart.date;

  const startTimeSelect = document.getElementById('cart-start-time');
  startTimeSelect.value = state.cart.startTime;

  const multiWrap = document.getElementById('multi-day-wrap');
  const endDateInput = document.getElementById('cart-end-date');
  const multiError = document.getElementById('multi-day-error');

  if (state.cart.duration === 'multiDay') {
    multiWrap.classList.remove('hidden');
    const minEnd = getDefaultMultiDayEnd(state.cart.date);
    endDateInput.min = minEnd;
    if (!state.cart.endDate) {
      state.cart.endDate = minEnd;
    }
    endDateInput.value = state.cart.endDate;
    const hasDateViolation = quote.violations.some((x) => x.type === 'multiday_invalid_dates');
    multiError.textContent = isEs
      ? 'La fecha de regreso debe ser posterior a la de salida.'
      : 'Return date must be after the charter departure date.';
    multiError.classList.toggle('hidden', !hasDateViolation);
  } else {
    multiWrap.classList.add('hidden');
    multiError.classList.add('hidden');
  }

  document.getElementById('cart-guests').value = quote.guests;
  document.getElementById('cart-guests-val').textContent = `${quote.guests} ${
    isEs ? (quote.guests > 1 ? 'Invitados' : 'Invitado') : quote.guests > 1 ? 'Guests' : 'Guest'
  }`;

  const smallGroupNote = document.getElementById('cart-small-group-note');
  if (v.smallGroupDiscount) {
    smallGroupNote.classList.remove('hidden');
    smallGroupNote.textContent =
      quote.smallGroupDiscount > 0
        ? isEs
          ? `10% de descuento automático aplicado por grupo menor a 10 personas (-$${quote.smallGroupDiscount}).`
          : `Automatic 10% small-group discount applied for <10 guests (-$${quote.smallGroupDiscount}).`
        : isEs
        ? 'Tip: Grupos menores a 10 invitados en 50FT Sea Ray reciben 10% automático.'
        : 'Tip: Parties under 10 guests on 50FT Sea Ray get an automatic 10% discount.';
  } else {
    smallGroupNote.classList.add('hidden');
  }

  document.getElementById('cart-discount-toggle').checked = state.cart.firstCharterDiscount;

  document.querySelectorAll('.dur-btn').forEach((btn) => {
    const key = btn.dataset.hours;
    btn.className =
      key === state.cart.duration
        ? 'dur-btn py-2 rounded-lg text-xs font-semibold bg-[#D8A96B] text-[#140F0C]'
        : 'dur-btn py-2 rounded-lg text-xs font-medium bg-white/5 text-[#DDD0BE] border border-white/10 hover:border-[#D8A96B]/40';
  });

  // Quick-Tap Popular Water Toys inside Step 1
  const quickToysEl = document.getElementById('cart-quick-toys');
  if (quickToysEl) {
    quickToysEl.innerHTML = QUICK_TOY_IDS.map((id) => {
      const a = ADDONS.find((x) => x.id === id);
      if (!a) return '';
      const active = state.cart.addonIds.includes(id);
      const eff = getEffectiveAddonPrice(v, a);
      const name = isEs ? a.nameEs : a.name;
      const priceLabel = eff.included
        ? isEs
          ? 'Incluido ($0)'
          : 'Included ($0)'
        : `$${eff.price}`;
      return `
        <button type="button" data-cart-toy="${id}" class="cart-quick-toy-btn p-2.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2 ${
          active
            ? 'bg-[#D8A96B]/15 border-[#D8A96B] text-[#FAF3E8]'
            : 'bg-[#140F0C] border-white/12 text-white/80 hover:border-[#D8A96B]/55'
        }">
          <div class="min-w-0">
            <div class="text-[11px] font-semibold truncate">${name}</div>
            <div class="text-[10px] ${eff.included ? 'text-emerald-400' : 'text-[#BFA992]'}">${priceLabel}${
        a.minHours > 4 && !eff.included ? ' · 6h' : ''
      }</div>
          </div>
          <span class="text-xs font-bold text-[#F3D9AD] shrink-0">${active ? '✓' : '+'}</span>
        </button>
      `;
    }).join('');
    quickToysEl.querySelectorAll('.cart-quick-toy-btn').forEach((btn) => {
      btn.addEventListener('click', () => onToggleAddon(btn.dataset.cartToy));
    });
  }

  // Add-ons + Catering combined list
  const addonsList = document.getElementById('cart-addons-list');
  const rows = [];

  quote.selectedAddons.forEach((a) => {
    const name = isEs ? a.nameEs : a.name;
    let statusLine = '';
    if (a.blocked) {
      statusLine = `<span class="text-amber-300">${isEs ? 'Requiere mínimo 6h' : 'Requires 6h+ charter'}</span>`;
    } else if (a.included) {
      statusLine = `<span class="text-emerald-400">${isEs ? 'Incluido ($0)' : 'Included ($0)'}</span>`;
    } else if (a.effectivePrice !== null) {
      statusLine = `<span class="text-[#DDD0BE]">$${a.effectivePrice.toLocaleString()}</span>`;
    } else {
      statusLine = `<span class="text-[#F3D9AD]">${isEs ? 'Cotización personalizada' : 'Custom Quote'}</span>`;
    }

    rows.push(`
      <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#140F0C]/90 border ${
        a.blocked ? 'border-amber-400/60' : 'border-white/10'
      } text-xs">
        <div>
          <div class="text-white font-medium">${name}</div>
          <div class="text-[11px]">${statusLine}</div>
        </div>
        <button type="button" data-remove-addon="${a.id}" class="remove-addon-btn text-[#BFA992] hover:text-rose-400 p-1" aria-label="Remove add-on">
          <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
        </button>
      </div>
    `);
  });

  quote.selectedCatering.forEach((c) => {
    rows.push(`
      <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#140F0C]/90 border border-white/10 text-xs">
        <div>
          <div class="text-white font-medium">${c.name} (${c.sizeLabel})</div>
          <div class="text-[11px] text-[#DDD0BE]">$${c.unitPrice} × ${c.qty} = $${c.lineTotal}</div>
        </div>
        <div class="flex items-center gap-1.5">
          <button type="button" data-cat-dec="${c.id}" data-cat-size="${c.sizeId}" class="cat-qty-btn px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white">-</button>
          <span class="text-white font-semibold">${c.qty}</span>
          <button type="button" data-cat-inc="${c.id}" data-cat-size="${c.sizeId}" class="cat-qty-btn px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white">+</button>
        </div>
      </div>
    `);
  });

  addonsList.innerHTML =
    rows.length > 0
      ? rows.join('')
      : `<div class="text-xs text-[#9C8772] italic py-2">${
          isEs ? 'Sin extras ni catering seleccionados.' : 'No add-ons or catering selected yet.'
        }</div>`;

  addonsList.querySelectorAll('.remove-addon-btn').forEach((btn) => {
    btn.addEventListener('click', () => onToggleAddon(btn.dataset.removeAddon));
  });
  addonsList.querySelectorAll('[data-cat-dec]').forEach((btn) => {
    btn.addEventListener('click', () => onUpdateCateringQty(btn.dataset.catDec, btn.dataset.catSize, -1));
  });
  addonsList.querySelectorAll('[data-cat-inc]').forEach((btn) => {
    btn.addEventListener('click', () => onUpdateCateringQty(btn.dataset.catInc, btn.dataset.catSize, 1));
  });

  // Render enforceable policy violations with one-click fixes
  const violationsEl = document.getElementById('cart-violations');
  violationsEl.innerHTML = quote.violations
    .map((err) => {
      if (err.type === 'min_hours') {
        return `
          <div class="p-3 rounded-xl bg-amber-500/15 border border-amber-400/40 text-[11px] text-amber-200 flex items-center justify-between gap-2">
            <span>${
              isEs
                ? `${err.addonName} requiere chárter de mínimo 6 horas.`
                : `${err.addonName} requires a 6-hour minimum charter.`
            }</span>
            <button type="button" class="fix-6h-btn shrink-0 px-2.5 py-1 rounded-lg bg-amber-400 text-abyss font-semibold">
              ${isEs ? 'Cambiar a 6h' : 'Switch to 6h'}
            </button>
          </div>
        `;
      }
      if (err.type === 'catering_min_platters') {
        return `
          <div class="p-3 rounded-xl bg-amber-500/15 border border-amber-400/40 text-[11px] text-amber-200 flex items-center justify-between gap-2">
            <span>${
              isEs
                ? 'El catering requiere un mínimo de 2 bandejas por chárter.'
                : 'Catering requires a minimum of 2 platters per charter.'
            }</span>
            <button type="button" class="fix-catering-btn shrink-0 px-2.5 py-1 rounded-lg bg-amber-400 text-abyss font-semibold">
              ${isEs ? 'Agregar +1' : 'Add +1'}
            </button>
          </div>
        `;
      }
      if (err.type === 'catering_lead_time') {
        return `
          <div class="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-[11px] text-rose-200">
            ${
              isEs
                ? 'Los pedidos de catering requieren al menos 36 horas de anticipación.'
                : 'Catering orders must be placed at least 36 hours prior to departure.'
            }
          </div>
        `;
      }
      return '';
    })
    .join('');

  violationsEl.querySelectorAll('.fix-6h-btn').forEach((btn) => {
    btn.addEventListener('click', onFixDuration6h);
  });
  violationsEl.querySelectorAll('.fix-catering-btn').forEach((btn) => {
    btn.addEventListener('click', onGoToCatering);
  });

  // Summary box
  document.getElementById('sum-departure-val').textContent = v.marina;
  const durLabel = DURATION_LABELS[quote.durationKey]?.[state.lang] || quote.durationKey;
  document.getElementById('sum-schedule-val').textContent =
    quote.durationKey === 'multiDay'
      ? `${state.cart.date} → ${state.cart.endDate} (${quote.multiDayCount}d)`
      : `${state.cart.date} · ${state.cart.startTime}`;

  document.getElementById('sum-base-label').textContent = `${v.name} (${durLabel})`;
  document.getElementById('sum-base-val').textContent = `$${quote.baseCost.toLocaleString()}`;

  document.getElementById('sum-weekday-row').classList.toggle('hidden', quote.weekdayDiscount === 0);
  document.getElementById('sum-weekday-val').textContent = `-$${quote.weekdayDiscount.toLocaleString()}`;

  document.getElementById('sum-smallgroup-row').classList.toggle('hidden', quote.smallGroupDiscount === 0);
  document.getElementById('sum-smallgroup-val').textContent = `-$${quote.smallGroupDiscount.toLocaleString()}`;

  const combinedAddons = quote.addonsTotal + quote.cateringTotal;
  document.getElementById('sum-addons-val').textContent = `$${combinedAddons.toLocaleString()}`;

  document.getElementById('sum-discount-row').classList.toggle('hidden', quote.firstCharterDiscount === 0);
  document.getElementById('sum-discount-val').textContent = `-$${quote.firstCharterDiscount.toLocaleString()}`;

  document.getElementById('sum-total-val').textContent = `$${quote.finalTotal.toLocaleString()}`;

  const incEl = document.getElementById('sum-included-note');
  if (quote.includedItems.length > 0) {
    incEl.textContent = `${isEs ? 'Incluido sin costo:' : 'Included complimentary:'} ${quote.includedItems.join(', ')}`;
    incEl.classList.remove('hidden');
  } else {
    incEl.classList.add('hidden');
  }

  const quoteEl = document.getElementById('sum-quote-note');
  if (quote.quoteItems.length > 0) {
    quoteEl.textContent = `${
      isEs ? '+ Extras por cotizar:' : '+ Custom quote items included:'
    } ${quote.quoteItems.join(', ')}`;
    quoteEl.classList.remove('hidden');
  } else {
    quoteEl.classList.add('hidden');
  }

  const submitBtn = document.getElementById('submit-charter-btn');
  submitBtn.disabled = !quote.canSubmit;
  const nextBtn = document.getElementById('checkout-next-btn');
  if (nextBtn) nextBtn.disabled = !quote.canSubmit;

  const badgeCount = 1 + state.cart.addonIds.length + quote.totalPlatters;
  document.getElementById('cart-badge').textContent = badgeCount;

  refreshIcons();
}

export function setCheckoutStep(step = 1) {
  const s1 = document.getElementById('checkout-step-1');
  const s2 = document.getElementById('checkout-step-2');
  const t1 = document.getElementById('checkout-tab-1');
  const t2 = document.getElementById('checkout-tab-2');
  const isStep2 = Number(step) === 2;

  if (s1) s1.classList.toggle('hidden', isStep2);
  if (s2) s2.classList.toggle('hidden', !isStep2);
  if (t1 && t2) {
    t1.className = !isStep2
      ? 'py-1.5 px-3 rounded-full font-semibold bg-[#D8A96B] text-[#140F0C] transition-colors'
      : 'py-1.5 px-3 rounded-full font-medium text-[#BFA992] hover:text-white transition-colors';
    t2.className = isStep2
      ? 'py-1.5 px-3 rounded-full font-semibold bg-[#D8A96B] text-[#140F0C] transition-colors'
      : 'py-1.5 px-3 rounded-full font-medium text-[#BFA992] hover:text-white transition-colors';
  }
  if (!isStep2) {
    document.getElementById('charter-confirmation')?.classList.add('hidden');
    document.getElementById('charter-request-form')?.classList.remove('hidden');
  }
}

export function openCartDrawer() {
  document.getElementById('cart-backdrop').classList.remove('hidden');
  const drawer = document.getElementById('cart-drawer');
  drawer.classList.remove('translate-x-full');
  // Force a style recalc so the compositor commits the open state. The
  // panel's ancestors are clean (direct child of body, no transform/filter),
  // so position:fixed is sound; its failure to paint on iPhone tracked the
  // page-wide image-memory overload fixed by deferred image loading.
  void drawer.offsetWidth;
}

export function closeCartDrawer() {
  document.getElementById('cart-backdrop').classList.add('hidden');
  document.getElementById('cart-drawer').classList.add('translate-x-full');
}

export function buildWhatsAppQuoteUrl(state, contact) {
  const quote = calculateCharterQuote(state.cart);
  const lines = [
    `Hello One Marine Miami! Charter Inquiry:`,
    `• Yacht: ${quote.vessel.name} (${quote.vessel.marina})`,
    `• Duration: ${quote.durationKey}${
      quote.durationKey === 'multiDay' ? ` (${state.cart.date} to ${state.cart.endDate})` : ''
    }`,
    `• Date & Time: ${state.cart.date} at ${state.cart.startTime}`,
    `• Guests: ${quote.guests}`,
    quote.selectedAddons.length
      ? `• Add-Ons: ${quote.selectedAddons.map((a) => a.name).join(', ')}`
      : null,
    quote.selectedCatering.length
      ? `• Catering: ${quote.selectedCatering.map((c) => `${c.qty}x ${c.name} (${c.sizeLabel})`).join(', ')}`
      : null,
    `• Estimated Total: $${quote.finalTotal.toLocaleString()}`,
    `• Client: ${contact.name} | ${contact.phone} | ${contact.email}`,
  ].filter(Boolean);
  return `https://wa.me/16454005499?text=${encodeURIComponent(lines.join('\n'))}`;
}

export async function postNetlifyForm(formName, payload) {
  const body = new URLSearchParams({ 'form-name': formName, ...payload }).toString();
  try {
    await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
  } catch {
    // Offline / local Vite preview gracefully ignores network POST failure
  }
}
