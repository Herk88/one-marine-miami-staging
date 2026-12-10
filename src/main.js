import './styles/main.css';
import { createIcons, icons } from 'lucide';
import { FLEET, ADDONS, CATERING_PLATTERS } from './data/catalog.js';
import { I18N } from './data/i18n.js';
import { calculateCharterQuote, getDefaultMultiDayEnd } from './lib/pricing.js';
import { installGlobalClickTracking, trackCrmEvent, submitCrmLead } from './lib/crmClient.js';
import { createHeroShowcase } from './components/heroShowcase.js';
import { createGalleryModal } from './components/galleryModal.js';
import { renderVesselReveal } from './components/vesselReveal.js';
import { renderFleetSection, updateFleetFilterPills } from './components/fleetSection.js';
import { renderInlineBuilder } from './components/inlineBuilder.js';
import { renderAddonsSection } from './components/addonsSection.js';
import { renderManagementSection } from './components/managementSection.js';
import { renderReviewsSection } from './components/reviewsSection.js';
import { renderMarinasAndFaq } from './components/marinasFaqSection.js';
import {
  renderCharterBuilder,
  openCartDrawer,
  closeCartDrawer,
  buildWhatsAppQuoteUrl,
  postNetlifyForm,
} from './components/charterBuilder.js';

const initDate = new Date();
initDate.setDate(initDate.getDate() + 3);
const defaultDateStr = initDate.toISOString().split('T')[0];

const state = {
  lang: 'en',
  activeVesselId: '80ft-azimut',
  marinaFilter: 'all',
  priceFilter: 'all',
  lengthFilter: 'all',
  fleetSort: 'price-asc',
  addonCategory: 'all',
  activeMgmtId: 'financial',
  cart: {
    vesselId: '80ft-azimut',
    duration: '4h',
    guests: 8,
    date: defaultDateStr,
    endDate: getDefaultMultiDayEnd(defaultDateStr),
    startTime: '10:30',
    addonIds: [],
    cateringItems: [],
    firstCharterDiscount: false,
  },
  mood: 'noon',
  autoOrbit: true,
  activeHotspot: null,
};

function refreshIcons() {
  createIcons({ icons });
}

let toastTimer = null;
function showToast(msg) {
  const toast = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  toast.classList.remove('opacity-0', 'translate-y-4');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-4');
  }, 3200);
}

window.addEventListener('DOMContentLoaded', () => {
  const gallery = createGalleryModal({ refreshIcons });

  const syncBuilders = () => {
    rerenderInlineBuilder();
    rerenderCart();
  };

  const rerenderCart = () =>
    renderCharterBuilder({
      state,
      onToggleAddon: handleToggleAddon,
      onUpdateCateringQty: handleUpdateCateringQty,
      onFixDuration6h: () => {
        state.cart.duration = '6h';
        syncBuilders();
        showToast(state.lang === 'es' ? 'Duración actualizada a 6 horas' : 'Updated charter duration to 6 hours');
      },
      onGoToCatering: () => {
        closeCartDrawer();
        state.addonCategory = 'Catering';
        updateAddonTabs();
        rerenderAddons();
        document.getElementById('addons').scrollIntoView({ behavior: 'smooth' });
      },
      refreshIcons,
    });

  const rerenderInlineBuilder = () =>
    renderInlineBuilder({
      state,
      onSelectVessel: (id) => {
        state.cart.vesselId = id;
        hero.loadVessel(id);
        rerenderReveal();
        rerenderAddons();
        syncBuilders();
      },
      onSetDuration: (dur) => {
        state.cart.duration = dur;
        if (dur === 'multiDay' && (!state.cart.endDate || state.cart.endDate <= state.cart.date)) {
          state.cart.endDate = getDefaultMultiDayEnd(state.cart.date);
        }
        syncBuilders();
      },
      onSetDate: (dateStr) => {
        state.cart.date = dateStr;
        if (state.cart.duration === 'multiDay' && (!state.cart.endDate || state.cart.endDate <= dateStr)) {
          state.cart.endDate = getDefaultMultiDayEnd(dateStr);
        }
        syncBuilders();
      },
      onSetEndDate: (endStr) => {
        state.cart.endDate = endStr;
        syncBuilders();
      },
      onSetStartTime: (tm) => {
        state.cart.startTime = tm;
        syncBuilders();
      },
      onSetGuests: (g) => {
        state.cart.guests = g;
        syncBuilders();
      },
      onToggleAddon: handleToggleAddon,
      onFixDuration6h: () => {
        state.cart.duration = '6h';
        syncBuilders();
        showToast(state.lang === 'es' ? 'Duración actualizada a 6 horas' : 'Updated charter duration to 6 hours');
      },
      onOpenCart: openCartDrawer,
      refreshIcons,
    });

  const handleInspect3D = (id) => {
    hero.loadVessel(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const name = FLEET.find((f) => f.id === id)?.name || '';
    trackCrmEvent('vessel_preview', { page: 'home', vessel: name, language: state.lang });
    showToast(state.lang === 'es' ? `${name} en portada` : `Loaded ${name} in Hero Showcase`);
  };

  const handleBookVessel = (id) => {
    state.cart.vesselId = id;
    hero.loadVessel(id);
    const name = FLEET.find((f) => f.id === id)?.name || '';
    trackCrmEvent('vessel_customize', { page: 'home', vessel: name, language: state.lang });
    rerenderReveal();
    rerenderAddons();
    syncBuilders();
    openCartDrawer();
  };

  const hero = createHeroShowcase(state, { onBookVessel: handleBookVessel });

  const rerenderReveal = () =>
    renderVesselReveal({
      state,
      onInspect3D: handleInspect3D,
      onBookVessel: handleBookVessel,
      onOpenGallery: (title, subtitle, photos) => {
        trackCrmEvent('vessel_gallery_open', { page: 'home', vessel: title, language: state.lang });
        gallery.open(title, subtitle, photos);
      },
      onSelectPackage: (dur) => {
        state.cart.duration = dur;
        syncBuilders();
        document.getElementById('charter-builder').scrollIntoView({ behavior: 'smooth' });
        showToast(state.lang === 'es' ? 'Itinerario cargado al cotizador' : 'Itinerary loaded into Charter Builder');
      },
      refreshIcons,
    });

  const rerenderFleet = () =>
    renderFleetSection({
      state,
      onInspect3D: handleInspect3D,
      onBookVessel: handleBookVessel,
      onOpenGallery: (title, subtitle, photos) => {
        trackCrmEvent('vessel_gallery_open', { page: 'home', vessel: title, language: state.lang });
        gallery.open(title, subtitle, photos);
      },
      refreshIcons,
    });

  const rerenderAddons = () =>
    renderAddonsSection({
      state,
      onToggleAddon: handleToggleAddon,
      onAddCatering: handleAddCatering,
      onOpenGallery: (title, subtitle, photos) => {
        trackCrmEvent('vessel_gallery_open', { page: 'home', vessel: title, language: state.lang });
        gallery.open(title, subtitle, photos);
      },
      refreshIcons,
    });

  const rerenderManagement = () =>
    renderManagementSection({
      state,
      onSelectPillar: (id) => {
        state.activeMgmtId = id;
        rerenderManagement();
      },
      onOpenMgmtWithTier: (tier) => {
        document.getElementById('mgmt-tier-select').value = tier;
        document.getElementById('mgmt-modal').classList.remove('hidden');
      },
      refreshIcons,
    });

  const rerenderReviews = () => renderReviewsSection({ state, refreshIcons });

  const rerenderMarinasFaq = () =>
    renderMarinasAndFaq({
      state,
      onJumpToMarina: (marinaName) => {
        state.marinaFilter = marinaName;
        updateFleetFilterPills(state);
        rerenderFleet();
        document.getElementById('fleet').scrollIntoView({ behavior: 'smooth' });
      },
      refreshIcons,
    });

  function handleToggleAddon(addonId) {
    const addon = ADDONS.find((a) => a.id === addonId);
    if (!addon) return;
    const idx = state.cart.addonIds.indexOf(addonId);
    const vessel = FLEET.find((f) => f.id === state.cart.vesselId);
    const isIncluded = vessel?.includedAddonIds?.includes(addonId);
    const name = state.lang === 'es' ? addon.nameEs : addon.name;

    if (idx >= 0) {
      state.cart.addonIds.splice(idx, 1);
      showToast(state.lang === 'es' ? `Eliminado: ${name}` : `Removed ${name}`);
    } else {
      state.cart.addonIds.push(addonId);
      if (!isIncluded && addon.minHours > 4 && state.cart.duration === '4h') {
        state.cart.duration = '6h';
        showToast(
          state.lang === 'es'
            ? `Agregado ${name} y actualizado a mínimo 6h`
            : `Added ${name} & updated charter to 6h minimum`
        );
      } else {
        showToast(state.lang === 'es' ? `Agregado: ${name}` : `Added ${name} to charter`);
      }
    }
    rerenderAddons();
    syncBuilders();
  }

  function handleAddCatering(platterId, sizeId) {
    const platter = CATERING_PLATTERS.find((p) => p.id === platterId);
    if (!platter) return;
    const existing = state.cart.cateringItems.find((c) => c.id === platterId && c.sizeId === sizeId);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.cateringItems.push({ id: platterId, sizeId, qty: 1 });
    }
    showToast(
      state.lang === 'es'
        ? `Bandeja agregada: ${platter.name}`
        : `Added catering platter: ${platter.name}`
    );
    rerenderAddons();
    syncBuilders();
  }

  function handleUpdateCateringQty(platterId, sizeId, delta) {
    const idx = state.cart.cateringItems.findIndex((c) => c.id === platterId && c.sizeId === sizeId);
    if (idx < 0) return;
    state.cart.cateringItems[idx].qty += delta;
    if (state.cart.cateringItems[idx].qty <= 0) {
      state.cart.cateringItems.splice(idx, 1);
    }
    rerenderAddons();
    syncBuilders();
  }

  function updateAddonTabs() {
    document.querySelectorAll('.addon-cat-btn').forEach((b) => {
      b.className =
        b.dataset.addonCat === state.addonCategory
          ? 'addon-cat-btn px-4 py-2 rounded-full text-xs font-semibold bg-[#D8A96B] text-[#140F0C]'
          : 'addon-cat-btn px-4 py-2 rounded-full text-xs font-medium bg-white/5 border border-white/15 text-white/70 hover:border-[#D8A96B]/50 hover:text-white';
    });
  }

  function applyLanguage(lang) {
    state.lang = lang;
    document.documentElement.lang = lang;
    const dict = I18N[lang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (dict[key]) el.innerHTML = dict[key];
    });
    const toggle = document.getElementById('lang-toggle');
    toggle.innerHTML =
      lang === 'en'
        ? 'EN <span class="text-white/40">|</span> <span class="text-white/60">ES</span>'
        : '<span class="text-white/60">EN</span> <span class="text-white/40">|</span> ES';
    hero.renderLanguage();
    rerenderReveal();
    rerenderFleet();
    rerenderAddons();
    rerenderManagement();
    rerenderReviews();
    rerenderMarinasFaq();
    syncBuilders();
    refreshIcons();
  }

  // Populate Cart vessel dropdown
  const cartSelect = document.getElementById('cart-vessel');
  FLEET.forEach((v) => {
    cartSelect.add(new Option(`${v.name} — From $${v.price.toLocaleString()}`, v.id));
  });

  cartSelect.addEventListener('change', (e) => {
    state.cart.vesselId = e.target.value;
    hero.loadVessel(e.target.value);
    rerenderReveal();
    rerenderAddons();
    syncBuilders();
  });

  document.getElementById('open-80ft-gallery')?.addEventListener('click', () => {
    const v80 = FLEET.find((f) => f.id === '80ft-azimut');
    if (v80) {
      trackCrmEvent('vessel_gallery_open', { page: 'home', vessel: v80.name, language: state.lang });
      gallery.open(v80.name, `${v80.marina} · ${v80.photos.length} Photos`, v80.photos);
    }
  });

  // Dribbble 5-field Quick Finder below Hero
  document.getElementById('qf-search-btn')?.addEventListener('click', () => {
    const dur = document.getElementById('qf-duration')?.value || '4h';
    const marina = document.getElementById('qf-marina')?.value || 'all';
    const length = document.getElementById('qf-length')?.value || 'all';
    const guests = Number(document.getElementById('qf-guests')?.value || 8);
    const price = document.getElementById('qf-price')?.value || 'all';

    state.marinaFilter = marina;
    state.lengthFilter = length;
    state.priceFilter = price;
    state.cart.duration = dur;
    state.cart.guests = guests;
    if (dur === 'multiDay' && (!state.cart.endDate || state.cart.endDate <= state.cart.date)) {
      state.cart.endDate = getDefaultMultiDayEnd(state.cart.date);
    }

    updateFleetFilterPills(state);
    rerenderFleet();
    rerenderReveal();
    syncBuilders();

    const matched = document.getElementById('fleet-count')?.textContent || '0';
    trackCrmEvent('quick_finder_search', {
      page: 'home',
      label: `${dur} | ${marina} | ${price}`,
      language: state.lang,
    });
    showToast(
      state.lang === 'es'
        ? `${matched} yate(s) filtrados y cotizador actualizado`
        : `${matched} matching yacht(s) loaded & quote synced`
    );
    document.getElementById('fleet')?.scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('cta-open-builder')?.addEventListener('click', () => {
    trackCrmEvent('cart_drawer_open', { page: 'home', label: 'cta-banner', language: state.lang });
    openCartDrawer();
  });
  document.getElementById('hero-schedule-btn')?.addEventListener('click', () => {
    trackCrmEvent('cart_drawer_open', { page: 'home', label: 'hero-reserve', language: state.lang });
    openCartDrawer();
  });

  // Scrolled Header Surface (transparent over hero -> crisp dark glass over white sections)
  const siteHeader = document.getElementById('site-header');
  const syncHeaderScroll = () => {
    if (!siteHeader) return;
    const scrolled = window.scrollY > 40;
    siteHeader.classList.toggle('bg-[#140F0C]/90', scrolled);
    siteHeader.classList.toggle('backdrop-blur-xl', scrolled);
    siteHeader.classList.toggle('border-b', scrolled);
    siteHeader.classList.toggle('border-[#D8A96B]/20', scrolled);
    siteHeader.classList.toggle('shadow-xl', scrolled);
  };
  window.addEventListener('scroll', syncHeaderScroll, { passive: true });
  syncHeaderScroll();

  // Fleet Filters & Sort
  document.querySelectorAll('.marina-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.marinaFilter = btn.dataset.marina;
      updateFleetFilterPills(state);
      rerenderFleet();
    });
  });
  document.querySelectorAll('.price-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.priceFilter = btn.dataset.price;
      updateFleetFilterPills(state);
      rerenderFleet();
    });
  });
  document.querySelectorAll('.length-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.lengthFilter = btn.dataset.length;
      updateFleetFilterPills(state);
      rerenderFleet();
    });
  });
  document.getElementById('fleet-sort').addEventListener('change', (e) => {
    state.fleetSort = e.target.value;
    rerenderFleet();
  });

  // Add-ons category tabs
  document.querySelectorAll('.addon-cat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.addonCategory = btn.dataset.addonCat;
      updateAddonTabs();
      rerenderAddons();
    });
  });

  // Cart drawer controls
  document.getElementById('open-cart-btn').addEventListener('click', () => {
    trackCrmEvent('cart_drawer_open', { page: 'home', label: 'header-book-now', language: state.lang });
    openCartDrawer();
  });
  document.getElementById('close-cart-btn').addEventListener('click', closeCartDrawer);
  document.getElementById('cart-backdrop').addEventListener('click', closeCartDrawer);
  document.getElementById('cart-browse-addons').addEventListener('click', closeCartDrawer);

  document.querySelectorAll('.dur-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.cart.duration = btn.dataset.hours;
      if (state.cart.duration === 'multiDay' && (!state.cart.endDate || state.cart.endDate <= state.cart.date)) {
        state.cart.endDate = getDefaultMultiDayEnd(state.cart.date);
      }
      syncBuilders();
    });
  });
  document.getElementById('cart-date').addEventListener('change', (e) => {
    state.cart.date = e.target.value;
    if (state.cart.duration === 'multiDay' && (!state.cart.endDate || state.cart.endDate <= state.cart.date)) {
      state.cart.endDate = getDefaultMultiDayEnd(state.cart.date);
    }
    syncBuilders();
  });
  document.getElementById('cart-end-date').addEventListener('change', (e) => {
    state.cart.endDate = e.target.value;
    syncBuilders();
  });
  document.getElementById('cart-start-time').addEventListener('change', (e) => {
    state.cart.startTime = e.target.value;
    syncBuilders();
  });
  document.getElementById('cart-guests').addEventListener('input', (e) => {
    state.cart.guests = Number(e.target.value);
    syncBuilders();
  });
  document.getElementById('cart-discount-toggle').addEventListener('change', (e) => {
    state.cart.firstCharterDiscount = e.target.checked;
    syncBuilders();
  });

  const charterForm = document.getElementById('charter-request-form');
  const confirmBox = document.getElementById('charter-confirmation');
  charterForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const quote = calculateCharterQuote(state.cart);
    if (!quote.canSubmit) {
      showToast(state.lang === 'es' ? 'Corrige los avisos antes de enviar.' : 'Please resolve the policy alerts before submitting.');
      return;
    }
    const contact = {
      name: document.getElementById('req-name').value.trim(),
      email: document.getElementById('req-email').value.trim(),
      phone: document.getElementById('req-phone').value.trim(),
      notes: document.getElementById('req-notes').value.trim(),
    };
    await postNetlifyForm('charter-request', {
      vessel: quote.vessel.name,
      marina: quote.vessel.marina,
      duration: quote.durationKey,
      date: state.cart.date,
      endDate: state.cart.endDate || '',
      startTime: state.cart.startTime,
      guests: String(quote.guests),
      addons: quote.selectedAddons.map((a) => a.name).join(', '),
      catering: quote.selectedCatering.map((c) => `${c.qty}x ${c.name} (${c.sizeLabel})`).join(', '),
      estimatedTotal: `$${quote.finalTotal.toLocaleString()}`,
      ...contact,
    });
    await submitCrmLead({
      formName: 'charter-request',
      sourcePage: 'index.html',
      occasion: 'Private Charter',
      vessel: quote.vessel.name,
      marina: quote.vessel.marina,
      duration: quote.durationKey,
      date: state.cart.date,
      endDate: state.cart.endDate || '',
      startTime: state.cart.startTime,
      guests: quote.guests,
      addons: quote.selectedAddons.map((a) => a.name).join(', '),
      catering: quote.selectedCatering.map((c) => `${c.qty}x ${c.name} (${c.sizeLabel})`).join(', '),
      estimatedTotal: quote.finalTotal,
      language: state.lang,
      ...contact,
    });

    document.getElementById('charter-whatsapp-link').href = buildWhatsAppQuoteUrl(state, contact);
    document.getElementById('charter-confirm-summary').textContent =
      state.lang === 'es'
        ? `Gracias, ${contact.name}. Solicitud registrada para ${quote.vessel.name} (${quote.vessel.marina}) el ${state.cart.date} a las ${state.cart.startTime}. Total estimado: $${quote.finalTotal.toLocaleString()}.`
        : `Thank you, ${contact.name}. Request logged for ${quote.vessel.name} (${quote.vessel.marina}) on ${state.cart.date} at ${state.cart.startTime}. Estimated total: $${quote.finalTotal.toLocaleString()}.`;

    charterForm.classList.add('hidden');
    confirmBox.classList.remove('hidden');
    refreshIcons();
    showToast(state.lang === 'es' ? 'Solicitud enviada a One Marine.' : 'Charter request sent to One Marine!');
  });

  document.getElementById('charter-new-btn').addEventListener('click', () => {
    confirmBox.classList.add('hidden');
    charterForm.classList.remove('hidden');
  });

  document.getElementById('lang-toggle').addEventListener('click', () => {
    applyLanguage(state.lang === 'en' ? 'es' : 'en');
  });

  document.getElementById('mobile-menu-btn').addEventListener('click', () => {
    document.getElementById('mobile-menu').classList.toggle('hidden');
  });
  document.querySelectorAll('.mobile-nav-link').forEach((l) => {
    l.addEventListener('click', () => document.getElementById('mobile-menu').classList.add('hidden'));
  });

  const offerModal = document.getElementById('offer-modal');
  const mgmtModal = document.getElementById('mgmt-modal');
  const openOffer = () => offerModal.classList.remove('hidden');
  const closeOffer = () => offerModal.classList.add('hidden');
  const openMgmt = () => mgmtModal.classList.remove('hidden');
  const closeMgmt = () => mgmtModal.classList.add('hidden');

  document.getElementById('open-offer-btn').addEventListener('click', openOffer);
  document.getElementById('mobile-offer-btn').addEventListener('click', () => {
    document.getElementById('mobile-menu').classList.add('hidden');
    openOffer();
  });
  document.getElementById('close-offer-modal').addEventListener('click', closeOffer);
  offerModal.addEventListener('click', (e) => {
    if (e.target === offerModal) closeOffer();
  });
  document.getElementById('offer-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = Object.fromEntries(fd.entries());
    await postNetlifyForm('first-charter-offer', data);
    await submitCrmLead({
      formName: 'first-charter-offer',
      sourcePage: 'index.html',
      occasion: '10% First Charter Offer',
      name: `${data.firstName || ''} ${data.lastName || ''}`.trim(),
      email: data.email || '',
      phone: data.phone || '',
      language: state.lang,
    });
    state.cart.firstCharterDiscount = true;
    syncBuilders();
    closeOffer();
    e.target.reset();
    showToast(
      state.lang === 'es'
        ? '¡10% de descuento activado en Tu Reserva!'
        : '10% First-Charter Discount unlocked & applied!'
    );
  });

  document.getElementById('open-mgmt-modal').addEventListener('click', openMgmt);
  document.getElementById('mgmt-consult-inline').addEventListener('click', openMgmt);
  document.getElementById('close-mgmt-modal').addEventListener('click', closeMgmt);
  mgmtModal.addEventListener('click', (e) => {
    if (e.target === mgmtModal) closeMgmt();
  });
  document.getElementById('mgmt-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = Object.fromEntries(fd.entries());
    await postNetlifyForm('vessel-management', data);
    await submitCrmLead({
      formName: 'vessel-management',
      sourcePage: 'index.html',
      occasion: `Vessel Management (${data.tier || 'Gold'})`,
      name: data.ownerName || '',
      email: data.email || '',
      phone: data.phone || '',
      vessel: data.vesselSpecs || '',
      marina: data.preferredMarina || '',
      notes: `Tier: ${data.tier || 'Gold'}`,
      language: state.lang,
    });
    closeMgmt();
    e.target.reset();
    showToast(
      state.lang === 'es'
        ? 'Solicitud de gestión recibida. Te contactaremos en 24h.'
        : 'Management consultation request received. We will reach out within 24h.'
    );
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeOffer();
      closeMgmt();
      closeCartDrawer();
    }
  });

  // Apply deep-linked ?vessel=... & ?lang=es from occasion landing pages
  const urlParams = new URLSearchParams(window.location.search);
  const deepVessel = urlParams.get('vessel');
  if (deepVessel && FLEET.some((v) => v.id === deepVessel)) {
    state.cart.vesselId = deepVessel;
    cartSelect.value = deepVessel;
  }

  // Initial renders
  rerenderReveal();
  rerenderFleet();
  rerenderInlineBuilder();
  rerenderAddons();
  rerenderManagement();
  rerenderReviews();
  rerenderMarinasFaq();
  rerenderCart();
  hero.init();
  installGlobalClickTracking('home');
  if (urlParams.get('lang') === 'es') {
    applyLanguage('es');
  } else {
    refreshIcons();
  }
});
