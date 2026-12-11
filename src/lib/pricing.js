import { FLEET, ADDONS, CATERING_PLATTERS, CATERING_SIZES } from '../data/catalog.js';

export function filterFleet(fleet, { marina = 'all', price = 'all', length = 'all', sort = 'featured' } = {}) {
  const list = fleet.filter((v) => {
    if (marina !== 'all' && v.marina !== marina) return false;
    if (price === 'under2000' && v.price >= 2000) return false;
    if (price === '2000to3000' && (v.price < 2000 || v.price > 3000)) return false;
    if (price === 'superyacht' && v.price < 5000) return false;
    if (length === '50-55' && (v.length < 50 || v.length > 55)) return false;
    if (length === '60-65' && (v.length < 60 || v.length > 65)) return false;
    if (length === '80-105' && v.length < 80) return false;
    return true;
  });

  const sorted = [...list];
  // 'featured' keeps catalog order (flagship pinned first by the fleet
  // section); price sorts are strictly honest — no pinning.
  if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price);
  else if (sort === 'length-desc') sorted.sort((a, b) => b.length - a.length || b.price - a.price);
  else if (sort === 'length-asc') sorted.sort((a, b) => a.length - b.length || a.price - b.price);
  return sorted;
}

export function getEffectiveAddonPrice(vessel, addon) {
  if (!addon) return { price: null, included: false };
  if (vessel?.includedAddonIds?.includes(addon.id)) {
    return { price: 0, included: true };
  }
  if (vessel?.addonPriceOverrides && addon.id in vessel.addonPriceOverrides) {
    return { price: vessel.addonPriceOverrides[addon.id], included: false };
  }
  return { price: addon.price, included: false };
}

export function isWeekdayRate(dateStr) {
  if (!dateStr) return false;
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return false;
  const day = d.getDay(); // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
  return day >= 1 && day <= 3;
}

export function isWeekendRate(dateStr) {
  if (!dateStr) return false;
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return false;
  const day = d.getDay();
  return day === 0 || day >= 4;
}

export function getDefaultMultiDayEnd(startDateStr) {
  if (!startDateStr) return '';
  const d = new Date(`${startDateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return '';
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

export function durationToHours(durationKey) {
  if (durationKey === '4h') return 4;
  if (durationKey === '6h') return 6;
  if (durationKey === '8h') return 8;
  if (durationKey === 'fullDay') return 10;
  if (durationKey === 'multiDay') return 24;
  return 4;
}

export function calculateCharterQuote(cart, now = new Date()) {
  const vessel = FLEET.find((f) => f.id === cart.vesselId) || FLEET[7];
  const durationKey = cart.duration || '4h';
  const guests = Math.max(1, Math.min(13, Number(cart.guests) || 1));

  // Base cost & multi-day handling
  let baseCost = vessel.rates['4h'];
  let multiDayCount = 1;
  let multiDayInvalid = false;

  if (durationKey === 'multiDay') {
    const start = cart.date ? new Date(`${cart.date}T12:00:00`) : null;
    const end = cart.endDate ? new Date(`${cart.endDate}T12:00:00`) : null;
    if (!start || !end || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      multiDayInvalid = true;
      baseCost = vessel.rates.fullDay;
    } else {
      multiDayCount = Math.round((end - start) / (1000 * 60 * 60 * 24));
      baseCost = vessel.rates.fullDay * multiDayCount;
    }
  } else {
    baseCost = vessel.rates[durationKey] ?? vessel.rates['4h'];
  }

  // Mon-Wed weekday perk (never Thu-Sun)
  const weekdayDiscount =
    durationKey !== 'multiDay' && isWeekdayRate(cart.date) && vessel.weekdayDiscount
      ? vessel.weekdayDiscount
      : 0;

  // Automatic 10% small group discount (e.g., 50FT Sea Ray for < 10 guests)
  let smallGroupDiscount = 0;
  if (
    vessel.smallGroupDiscount &&
    guests <= vessel.smallGroupDiscount.maxGuests
  ) {
    smallGroupDiscount = Math.round(baseCost * vessel.smallGroupDiscount.rate);
  }

  // Add-ons evaluation + strict 6-hour minimum enforcement
  const hoursEquivalent = durationToHours(durationKey);
  const selectedAddons = [];
  const quoteItems = [];
  const includedItems = [];
  const violations = [];
  let addonsTotal = 0;

  for (const id of cart.addonIds || []) {
    const addon = ADDONS.find((a) => a.id === id);
    if (!addon) continue;
    const eff = getEffectiveAddonPrice(vessel, addon);
    const requiresSixHours = !eff.included && addon.minHours > hoursEquivalent;
    if (requiresSixHours) {
      violations.push({
        type: 'min_hours',
        addonId: addon.id,
        addonName: addon.name,
        requiredHours: addon.minHours,
      });
    }
    if (eff.included) {
      includedItems.push(addon.name);
    } else if (eff.price !== null) {
      addonsTotal += eff.price;
    } else {
      quoteItems.push(addon.name);
    }
    selectedAddons.push({
      ...addon,
      effectivePrice: eff.price,
      included: eff.included,
      blocked: requiresSixHours,
    });
  }

  // Catering evaluation (minimum 2 platters + 36h lead time)
  const selectedCatering = [];
  let totalPlatters = 0;
  let cateringTotal = 0;

  for (const item of cart.cateringItems || []) {
    const platter = CATERING_PLATTERS.find((p) => p.id === item.id);
    const sizeObj = CATERING_SIZES.find((s) => s.id === item.sizeId) || CATERING_SIZES[0];
    const qty = Math.max(1, Number(item.qty) || 1);
    if (!platter) continue;
    totalPlatters += qty;
    const lineTotal = sizeObj.price * qty;
    cateringTotal += lineTotal;
    selectedCatering.push({
      id: platter.id,
      name: platter.name,
      img: platter.img,
      sizeId: sizeObj.id,
      sizeLabel: sizeObj.label,
      unitPrice: sizeObj.price,
      qty,
      lineTotal,
    });
  }

  if (totalPlatters > 0 && totalPlatters < 2) {
    violations.push({
      type: 'catering_min_platters',
      currentPlatters: totalPlatters,
      requiredPlatters: 2,
    });
  }

  if (totalPlatters > 0 && cart.date) {
    const startTime = cart.startTime || '10:30';
    const departureDt = new Date(`${cart.date}T${startTime}:00`);
    if (!Number.isNaN(departureDt.getTime())) {
      const hoursAhead = (departureDt - now) / (1000 * 60 * 60);
      if (hoursAhead < 36) {
        violations.push({
          type: 'catering_lead_time',
          hoursAhead: Math.max(0, Math.round(hoursAhead)),
          requiredHours: 36,
        });
      }
    }
  }

  if (multiDayInvalid) {
    violations.push({ type: 'multiday_invalid_dates' });
  }

  // Placeholder discount policy (client to confirm — audit 2026-12-11):
  // the two 10% offers never stack. Small-group is 10% of base; first-
  // charter is 10% of the subtotal after weekday + add-ons + catering.
  // Apply only the better single % discount; weekday −$100 still applies.
  const grossSubtotal = Math.max(0, baseCost - weekdayDiscount + addonsTotal + cateringTotal);
  const firstCharterCandidate = cart.firstCharterDiscount
    ? Math.round((grossSubtotal - smallGroupDiscount) * 0.1)
    : 0;
  let appliedSmallGroup = smallGroupDiscount;
  let firstCharterDiscount = 0;
  if (firstCharterCandidate > smallGroupDiscount) {
    firstCharterDiscount = Math.round(grossSubtotal * 0.1);
    appliedSmallGroup = 0;
  }
  const subtotal = Math.max(0, grossSubtotal - appliedSmallGroup);
  const finalTotal = Math.max(0, subtotal - firstCharterDiscount);

  return {
    vessel,
    durationKey,
    multiDayCount,
    guests,
    baseCost,
    weekdayDiscount,
    smallGroupDiscount: appliedSmallGroup,
    addonsTotal,
    cateringTotal,
    totalPlatters,
    firstCharterDiscount,
    finalTotal,
    selectedAddons,
    selectedCatering,
    quoteItems,
    includedItems,
    violations,
    canSubmit: violations.length === 0,
  };
}
