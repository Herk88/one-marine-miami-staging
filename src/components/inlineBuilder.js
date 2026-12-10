import { ADDONS, DURATION_LABELS, FLEET } from '../data/catalog.js';
import { calculateCharterQuote, getDefaultMultiDayEnd, getEffectiveAddonPrice } from '../lib/pricing.js';
import { buildWhatsAppQuoteUrl } from './charterBuilder.js';

const QUICK_TOY_IDS = ['seabob', 'trampoline', 'waterslide', 'floating-pool'];

export function renderInlineBuilder({
  state,
  onSelectVessel,
  onSetDuration,
  onSetDate,
  onSetEndDate,
  onSetStartTime,
  onSetGuests,
  onToggleAddon,
  onFixDuration6h,
  onOpenCart,
  refreshIcons,
}) {
  const root = document.getElementById('inline-builder-root');
  if (!root) return;

  const isEs = state.lang === 'es';
  const quote = calculateCharterQuote(state.cart);
  const v = quote.vessel;

  const minEnd = getDefaultMultiDayEnd(state.cart.date);
  const multiInvalid = quote.violations.some((x) => x.type === 'multiday_invalid_dates');

  root.innerHTML = `
    <div class="bg-[#1C1510] border border-[#D8A96B]/25 rounded-2xl p-5 sm:p-8 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-7 items-start text-[#FAF3E8]">
      <!-- Left Configurator (Matte Obsidian) -->
      <div class="lg:col-span-7 space-y-5">
        <!-- Yacht Select + Thumbnail -->
        <div class="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
          <img src="${v.img}" alt="${v.name}" class="w-full sm:w-36 h-28 sm:h-24 rounded-xl object-cover border border-[#D8A96B]/30 shrink-0" loading="lazy" />
          <div class="flex-1 space-y-1.5">
            <label for="ib-vessel" class="block text-[11px] uppercase tracking-[0.18em] text-[#D8A96B] font-semibold">${
              isEs ? '1. Selecciona Tu Yate' : '1. Select Your Yacht'
            }</label>
            <select id="ib-vessel" class="w-full bg-[#140F0C] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#FAF3E8] focus:outline-none focus:border-[#D8A96B]">
              ${FLEET.map(
                (f) =>
                  `<option value="${f.id}" ${f.id === v.id ? 'selected' : ''}>${f.name} — ${
                    isEs ? 'Desde' : 'From'
                  } $${f.price.toLocaleString()} (${f.marina})</option>`
              ).join('')}
            </select>
            <div class="text-xs text-white/55">${v.marina} · ${v.length} ft · ${
              isEs ? `Máx. ${v.guests} invitados (USCG)` : `Up to ${v.guests} guests (USCG)`
            }</div>
          </div>
        </div>

        <!-- Duration -->
        <div>
          <label class="block text-[11px] uppercase tracking-[0.18em] text-[#D8A96B] font-semibold mb-2">${
            isEs ? '2. Duración y Horario' : '2. Duration & Schedule'
          }</label>
          <div class="grid grid-cols-3 sm:grid-cols-5 gap-2">
            ${['4h', '6h', '8h', 'fullDay', 'multiDay']
              .map((key) => {
                const active = state.cart.duration === key;
                const label = DURATION_LABELS[key][state.lang];
                return `<button type="button" data-ib-dur="${key}" class="ib-dur-btn py-2.5 px-2 rounded-full text-xs font-semibold transition-all ${
                  active
                    ? 'bg-[#D8A96B] text-[#140F0C]'
                    : 'bg-[#140F0C] text-white/70 border border-white/15 hover:border-[#D8A96B] hover:text-white'
                }">${label}</button>`;
              })
              .join('')}
          </div>
        </div>

        <!-- Date, Start Time, Multi-Day End Date -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label for="ib-date" class="block text-[11px] uppercase tracking-wider text-white/55 mb-1">${
              isEs ? 'Fecha de Salida' : 'Departure Date'
            }</label>
            <input id="ib-date" type="date" value="${state.cart.date}" class="w-full bg-[#140F0C] border border-white/15 rounded-xl px-3 py-2 text-xs text-[#FAF3E8] focus:outline-none focus:border-[#D8A96B]" />
          </div>
          <div>
            <label for="ib-time" class="block text-[11px] uppercase tracking-wider text-white/55 mb-1">${
              isEs ? 'Hora de Salida' : 'Start Time'
            }</label>
            <select id="ib-time" class="w-full bg-[#140F0C] border border-white/15 rounded-xl px-3 py-2 text-xs text-[#FAF3E8] focus:outline-none focus:border-[#D8A96B]">
              ${['09:00', '10:30', '12:00', '14:00', '15:30']
                .map(
                  (tm) =>
                    `<option value="${tm}" ${state.cart.startTime === tm ? 'selected' : ''}>${tm}</option>`
                )
                .join('')}
            </select>
          </div>
          <div class="${state.cart.duration === 'multiDay' ? '' : 'opacity-45 pointer-events-none'}">
            <label for="ib-end-date" class="block text-[11px] uppercase tracking-wider text-white/55 mb-1">${
              isEs ? 'Regreso (Varios Días)' : 'Return (Multi-Day)'
            }</label>
            <input id="ib-end-date" type="date" min="${minEnd}" value="${state.cart.endDate || minEnd}" class="w-full bg-[#140F0C] border border-white/15 rounded-xl px-3 py-2 text-xs text-[#FAF3E8] focus:outline-none focus:border-[#D8A96B]" />
          </div>
        </div>
        ${
          multiInvalid
            ? `<p class="text-xs text-rose-400 font-medium">${
                isEs
                  ? 'La fecha de regreso debe ser posterior a la de salida.'
                  : 'Return date must be after the departure date.'
              }</p>`
            : ''
        }

        <!-- Party Size -->
        <div>
          <div class="flex items-center justify-between text-xs mb-1.5">
            <span class="uppercase tracking-[0.18em] text-[#D8A96B] font-semibold">${
              isEs ? '3. Invitados (Máx. USCG 13)' : '3. Party Size (USCG Max 13)'
            }</span>
            <span class="font-semibold text-[#F3D9AD]">${quote.guests} ${
              isEs ? (quote.guests > 1 ? 'Invitados' : 'Invitado') : quote.guests > 1 ? 'Guests' : 'Guest'
            }</span>
          </div>
          <input id="ib-guests" type="range" min="1" max="13" value="${quote.guests}" class="w-full accent-[#D8A96B]" />
          ${
            v.smallGroupDiscount
              ? `<p class="text-[11px] text-[#F3D9AD] mt-1">${
                  quote.smallGroupDiscount > 0
                    ? isEs
                      ? `10% de descuento automático aplicado (<10 invitados): -$${quote.smallGroupDiscount}`
                      : `Automatic 10% small-group discount applied (<10 guests): -$${quote.smallGroupDiscount}`
                    : isEs
                    ? 'Cortesía: Menos de 10 invitados en 50FT Sea Ray reciben 10% automático.'
                    : 'Privilege: Parties under 10 on 50FT Sea Ray automatically save 10%.'
                }</p>`
              : ''
          }
        </div>

        <!-- Quick Watersports Chips -->
        <div>
          <div class="text-[11px] uppercase tracking-[0.18em] text-[#D8A96B] font-semibold mb-2">${
            isEs ? '4. Juguetes Acuáticos Populares' : '4. Quick-Add Watersports'
          }</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${QUICK_TOY_IDS.map((id) => {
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
                <button type="button" data-ib-toy="${id}" class="ib-toy-btn p-3 rounded-xl border text-left transition-all flex items-center justify-between gap-2 ${
                  active
                    ? 'bg-[#D8A96B]/15 border-[#D8A96B] text-[#FAF3E8]'
                    : 'bg-[#140F0C] border-white/12 text-white/80 hover:border-[#D8A96B]/55'
                }">
                  <div>
                    <div class="text-xs font-semibold">${name}</div>
                    <div class="text-[11px] ${
                      eff.included
                        ? 'text-emerald-400'
                        : active
                        ? 'text-[#F3D9AD]'
                        : 'text-white/55'
                    }">${priceLabel}${a.minHours > 4 && !eff.included ? ' · 6h min' : ''}</div>
                  </div>
                  <span class="text-xs font-bold ${active ? 'text-[#F3D9AD]' : 'text-[#D8A96B]'}">${
                active ? '✓' : '+'
              }</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <!-- Right Private Quote Ledger -->
      <div class="lg:col-span-5 rounded-2xl bg-[#140F0C] border border-[#D8A96B]/45 text-[#FAF3E8] p-5 sm:p-6 space-y-4 shadow-xl">
        <div class="flex items-center justify-between border-b border-[#D8A96B]/20 pb-3">
          <div>
            <div class="text-[10px] uppercase tracking-[0.22em] text-[#D8A96B] font-semibold">${
              isEs ? 'Resumen en Vivo' : 'Private Quote Ledger'
            }</div>
            <h3 class="font-luxury text-2xl sm:text-3xl font-normal text-[#FAF3E8]">${v.name}</h3>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-white/10 text-[11px] text-[#F3D9AD]">${v.marina}</span>
        </div>

        <div class="space-y-2 text-xs">
          <div class="flex justify-between text-white/60">
            <span>${isEs ? 'Horario' : 'Schedule'}</span>
            <span class="text-[#FAF3E8] font-medium">${
              quote.durationKey === 'multiDay'
                ? `${state.cart.date} → ${state.cart.endDate || minEnd} (${quote.multiDayCount}d)`
                : `${state.cart.date} · ${state.cart.startTime}`
            }</span>
          </div>
          <div class="flex justify-between text-white/80">
            <span>${DURATION_LABELS[quote.durationKey][state.lang]}</span>
            <span>$${quote.baseCost.toLocaleString()}</span>
          </div>
          ${
            quote.weekdayDiscount > 0
              ? `<div class="flex justify-between text-emerald-400"><span>${
                  isEs ? 'Descuento Lun–Mié' : 'Mon–Wed Weekday Perk'
                }</span><span>-$${quote.weekdayDiscount}</span></div>`
              : ''
          }
          ${
            quote.smallGroupDiscount > 0
              ? `<div class="flex justify-between text-emerald-400"><span>${
                  isEs ? 'Desc. Grupo Pequeño (<10)' : 'Small Group Discount (<10)'
                }</span><span>-$${quote.smallGroupDiscount}</span></div>`
              : ''
          }
          <div class="flex justify-between text-white/80">
            <span>${isEs ? 'Extras y Catering' : 'Add-Ons & Catering'}</span>
            <span>$${(quote.addonsTotal + quote.cateringTotal).toLocaleString()}</span>
          </div>
          ${
            quote.firstCharterDiscount > 0
              ? `<div class="flex justify-between text-[#F3D9AD]"><span>${
                  isEs ? 'Oferta 10% Primer Chárter' : '10% First-Charter Offer'
                }</span><span>-$${quote.firstCharterDiscount}</span></div>`
              : ''
          }
          <div class="pt-3 border-t border-[#D8A96B]/20 flex items-baseline justify-between">
            <span class="font-semibold text-[#FAF3E8] text-sm">${isEs ? 'Total Estimado' : 'Estimated Total'}</span>
            <span class="font-luxury text-3xl sm:text-4xl font-normal text-[#F3D9AD]">$${quote.finalTotal.toLocaleString()}</span>
          </div>
        </div>

        ${
          quote.violations.some((x) => x.type === 'min_hours')
            ? `<div class="p-3 rounded-xl bg-amber-500/15 border border-amber-400/40 text-[11px] text-amber-200 flex items-center justify-between gap-2">
                <span>${
                  isEs ? 'Tobogán / Piscina requieren mínimo 6h.' : 'Slide / Pool require a 6h minimum charter.'
                }</span>
                <button type="button" id="ib-fix-6h" class="px-2.5 py-1 rounded-full bg-amber-400 text-black font-semibold shrink-0">${
                  isEs ? 'Cambiar a 6h' : 'Switch to 6h'
                }</button>
              </div>`
            : ''
        }

        <div class="space-y-2.5 pt-1">
          <button type="button" id="ib-complete-btn" class="w-full py-3 rounded-full bg-[#D8A96B] text-[#140F0C] font-semibold text-sm hover:bg-[#F3D9AD] transition-colors">
            ${isEs ? 'Completar Reserva →' : 'Complete Reservation →'}
          </button>
          <a href="${buildWhatsAppQuoteUrl(state, {
            name: 'Website Visitor',
            phone: 'N/A',
            email: 'N/A',
          })}" target="_blank" rel="noopener noreferrer" class="w-full py-2.5 rounded-full bg-white/5 border border-[#D8A96B]/35 text-[#F3D9AD] font-semibold text-xs text-center block hover:bg-white/10 transition-colors">
            ${isEs ? 'Enviar Cotización por WhatsApp' : 'Send Instant WhatsApp Quote'}
          </a>
        </div>
        <p class="text-[10px] text-white/50 text-center">${
          isEs
            ? 'Aceptamos Tarjeta, Wire y Zelle · Propina 15–20% no incluida'
            : 'Credit Card, Bank Wire & Zelle accepted · Excludes 15–20% crew gratuity'
        }</p>
      </div>
    </div>
  `;

  document.getElementById('ib-vessel').addEventListener('change', (e) => onSelectVessel(e.target.value));
  root.querySelectorAll('.ib-dur-btn').forEach((btn) => {
    btn.addEventListener('click', () => onSetDuration(btn.dataset.ibDur));
  });
  document.getElementById('ib-date').addEventListener('change', (e) => onSetDate(e.target.value));
  document.getElementById('ib-end-date').addEventListener('change', (e) => onSetEndDate(e.target.value));
  document.getElementById('ib-time').addEventListener('change', (e) => onSetStartTime(e.target.value));
  document.getElementById('ib-guests').addEventListener('input', (e) => onSetGuests(Number(e.target.value)));
  root.querySelectorAll('.ib-toy-btn').forEach((btn) => {
    btn.addEventListener('click', () => onToggleAddon(btn.dataset.ibToy));
  });
  const fixBtn = document.getElementById('ib-fix-6h');
  if (fixBtn) fixBtn.addEventListener('click', onFixDuration6h);
  document.getElementById('ib-complete-btn').addEventListener('click', onOpenCart);

  refreshIcons();
}
