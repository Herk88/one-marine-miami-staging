import './styles/main.css';
import { initThemeSwitcher, setPalettePillHidden } from './lib/themeSwitcher.js';
import { refreshIcons } from './lib/icons.js';
import { FLEET, ADDONS, CATERING_PLATTERS } from './data/catalog.js';
import { I18N } from './data/i18n.js';
import { calculateCharterQuote, getDefaultMultiDayEnd } from './lib/pricing.js';
import { installGlobalClickTracking, trackCrmEvent, submitCrmLead } from './lib/crmClient.js';
import { gateImages } from './lib/lazyImages.js';
import { initLuxuryScroll } from './lib/luxuryScroll.js';
import { createHeroShowcase } from './components/heroShowcase.js';
import { createGalleryModal } from './components/galleryModal.js';
import { renderFleetSection, updateFleetFilterPills } from './components/fleetSection.js';
import { renderAddonsSection } from './components/addonsSection.js';
import { renderManagementSection } from './components/managementSection.js';
import { renderReviewsSection } from './components/reviewsSection.js';
import { renderMarinasAndFaq } from './components/marinasFaqSection.js';
import {
  renderCharterBuilder,
  openCartDrawer,
  closeCartDrawer,
  setCheckoutStep,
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
  fleetSort: 'featured',
  fleetView: 'grid',
  fleetExpanded: false,
  addonCategory: 'all',
  activeMgmtId: 'financial',
  activeHubTab: 'reviews',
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
  cartTouched: false,
  mood: 'noon',
  autoOrbit: true,
  activeHotspot: null,
};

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
  initThemeSwitcher();
  const gallery = createGalleryModal({
    refreshIcons,
    onBookVessel: (id) => handleBookVessel(id),
    getLang: () => state.lang,
  });

  const syncBuilders = () => {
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

  const handleBookVessel = (id) => {
    state.cartTouched = true;
    state.cart.vesselId = id;
    hero.loadVessel(id);
    const name = FLEET.find((f) => f.id === id)?.name || '';
    trackCrmEvent('vessel_customize', { page: 'home', vessel: name, language: state.lang });
    rerenderAddons();
    syncBuilders();
    setCheckoutStep(1);
    openCartDrawer();
  };

  const hero = createHeroShowcase(state, { onBookVessel: handleBookVessel });

  const handleInspect3D = (id) => {
    hero.loadVessel(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const name = FLEET.find((f) => f.id === id)?.name || '';
    trackCrmEvent('vessel_preview', { page: 'home', vessel: name, language: state.lang });
    showToast(state.lang === 'es' ? `${name} en portada` : `Loaded ${name} in Hero Showcase`);
  };

  const rerenderFleet = () =>
    renderFleetSection({
      state,
      onInspect3D: handleInspect3D,
      onBookVessel: handleBookVessel,
      onOpenGallery: (title, subtitle, photos, vessel) => {
        trackCrmEvent('vessel_gallery_open', { page: 'home', vessel: title, language: state.lang });
        gallery.open(title, subtitle, photos, 0, vessel || null);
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

  function promptPickYachtFirst() {
    showToast(
      state.lang === 'es'
        ? 'Primero elige tu yate y luego agrega extras.'
        : 'Pick your yacht first, then add extras.'
    );
    document.getElementById('fleet')?.scrollIntoView({ behavior: 'smooth' });
  }

  function handleToggleAddon(addonId) {
    const addon = ADDONS.find((a) => a.id === addonId);
    if (!addon) return;
    if (!state.cartTouched) return promptPickYachtFirst();
    const idx = state.cart.addonIds.indexOf(addonId);
    const vessel = FLEET.find((f) => f.id === state.cart.vesselId);
    const isIncluded = vessel?.includedAddonIds?.includes(addonId);
    const name = state.lang === 'es' ? addon.nameEs : addon.name;

    state.cartTouched = true;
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
    if (!state.cartTouched) return promptPickYachtFirst();
    state.cartTouched = true;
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
          : 'addon-cat-btn px-4 py-2 rounded-full text-xs font-medium bg-white border border-black/10 text-[#140F0C]/70 hover:border-[#D8A96B]/60 hover:text-[#140F0C]';
    });
  }

  function applyLanguage(lang) {
    state.lang = lang;
    document.documentElement.lang = lang;
    const url = new URL(window.location.href);
    url.searchParams.set('lang', lang);
    window.history.replaceState(null, '', url);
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
    const placeholderOpt = cartSelect?.querySelector('option[value=""]');
    if (placeholderOpt) placeholderOpt.textContent = dict.cart_choose_yacht;
    hero.renderLanguage();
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
  cartSelect?.add(new Option(I18N[state.lang].cart_choose_yacht, ''));
  FLEET.forEach((v) => {
    cartSelect?.add(new Option(`${v.name} — From $${v.price.toLocaleString()}`, v.id));
  });

  cartSelect?.addEventListener('change', (e) => {
    if (!e.target.value) return;
    state.cartTouched = true;
    state.cart.vesselId = e.target.value;
    hero.loadVessel(e.target.value);
    rerenderAddons();
    syncBuilders();
  });

  document.getElementById('open-80ft-gallery')?.addEventListener('click', () => {
    const v80 = FLEET.find((f) => f.id === '80ft-azimut');
    if (v80) {
      trackCrmEvent('vessel_gallery_open', { page: 'home', vessel: v80.name, language: state.lang });
      gallery.open(v80.name, `${v80.marina} · ${v80.photos.length} ${state.lang === 'es' ? 'Fotos' : 'Photos'}`, v80.photos);
    }
  });

  // Simplified 3-Field Quick Finder below Hero
  document.getElementById('qf-search-btn')?.addEventListener('click', () => {
    const marina = document.getElementById('qf-marina')?.value || 'all';
    const guests = Number(document.getElementById('qf-guests')?.value || 8);
    const price = document.getElementById('qf-price')?.value || 'all';
    const finderDate = document.getElementById('qf-date')?.value || '';
    if (finderDate) {
      state.cart.date = finderDate;
      if (state.cart.duration === 'multiDay' && (!state.cart.endDate || state.cart.endDate <= state.cart.date)) {
        state.cart.endDate = getDefaultMultiDayEnd(state.cart.date);
      }
    }

    state.marinaFilter = marina;
    state.priceFilter = price;
    state.fleetExpanded = false;
    state.cart.guests = guests;

    updateFleetFilterPills(state);
    rerenderFleet();
    syncBuilders();

    const matched = document.getElementById('fleet-total')?.textContent || '0';
    trackCrmEvent('quick_finder_search', {
      page: 'home',
      label: `${marina} | ${price} | ${guests}g`,
      language: state.lang,
    });
    showToast(
      state.lang === 'es'
        ? matched === '0'
          ? 'Ningún yate coincide — prueba otros filtros.'
          : `Te mostramos ${matched} yate${matched === '1' ? '' : 's'} que coinciden con tu búsqueda.`
        : matched === '0'
          ? 'No yachts match — try different filters.'
          : `Showing ${matched} yacht${matched === '1' ? '' : 's'} that match your search.`
    );
    document.getElementById('fleet')?.scrollIntoView({ behavior: 'smooth' });
  });

  // Header Visual Experiences Dropdown (all 6 Landing Pages)
  const expTrigger = document.getElementById('nav-exp-trigger');
  const expMenu = document.getElementById('nav-exp-menu');
  const setExpMenuOpen = (open) => {
    if (!expTrigger || !expMenu) return;
    if (open) {
      document.querySelectorAll('[data-theme-panel]').forEach((p) => p.classList.add('hidden'));
    }
    expMenu.classList.toggle('hidden', !open);
    expTrigger.setAttribute('aria-expanded', String(open));
  };
  if (expTrigger && expMenu) {
    expTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      setExpMenuOpen(expMenu.classList.contains('hidden'));
    });
    document.addEventListener('click', (e) => {
      if (!expMenu.contains(e.target) && !expTrigger.contains(e.target)) setExpMenuOpen(false);
    });
  }

  // Unified 4-Tab Concierge Hub + anchor auto-switching
  const setActiveHubTab = (tabId) => {
    state.activeHubTab = tabId;
    document.querySelectorAll('.hub-tab-btn').forEach((btn) => {
      const active = btn.dataset.hubTab === tabId;
      btn.className = active
        ? 'hub-tab-btn px-4 sm:px-5 py-2 rounded-full text-xs font-semibold whitespace-nowrap bg-[#D8A96B] text-[#140F0C] transition-colors'
        : 'hub-tab-btn px-4 sm:px-5 py-2 rounded-full text-xs font-medium whitespace-nowrap text-[#140F0C]/65 hover:text-[#140F0C] transition-colors';
    });
    document.querySelectorAll('[data-hub-panel]').forEach((panel) => {
      panel.classList.toggle('hidden', panel.dataset.hubPanel !== tabId);
    });
  };
  document.querySelectorAll('.hub-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => setActiveHubTab(btn.dataset.hubTab));
  });
  document.addEventListener('click', (e) => {
    const a = e.target?.closest?.('a[href^="#"]');
    if (!a) return;
    const hash = a.getAttribute('href').slice(1);
    if (['reviews', 'marinas', 'management', 'faq'].includes(hash)) {
      e.preventDefault();
      setActiveHubTab(hash);
      document.getElementById('info-hub')?.scrollIntoView({ behavior: 'smooth' });
    } else if (hash === 'charter-builder') {
      e.preventDefault();
      setCheckoutStep(1);
      openCartDrawer();
    }
  });

  // Horizontal Rail Prev/Next & Carousel/Grid Toggle
  const fleetGridEl = document.getElementById('fleet-grid');
  document.getElementById('fleet-prev')?.addEventListener('click', () => {
    fleetGridEl?.scrollBy({ left: -430, behavior: 'smooth' });
  });
  document.getElementById('fleet-next')?.addEventListener('click', () => {
    fleetGridEl?.scrollBy({ left: 430, behavior: 'smooth' });
  });
  document.getElementById('fleet-view-toggle')?.addEventListener('click', () => {
    state.fleetView = state.fleetView === 'carousel' ? 'grid' : 'carousel';
    // "Show All 9" grid means all of them; carousel keeps its expand state.
    if (state.fleetView === 'grid') state.fleetExpanded = true;
    rerenderFleet();
  });

  const addonsGridEl = document.getElementById('addons-grid');
  document.getElementById('addons-prev')?.addEventListener('click', () => {
    addonsGridEl?.scrollBy({ left: -320, behavior: 'smooth' });
  });
  document.getElementById('addons-next')?.addEventListener('click', () => {
    addonsGridEl?.scrollBy({ left: 320, behavior: 'smooth' });
  });

  document.getElementById('cta-open-builder')?.addEventListener('click', () => {
    trackCrmEvent('cart_drawer_open', { page: 'home', label: 'cta-banner', language: state.lang });
    setCheckoutStep(1);
    openCartDrawer();
  });
  document.getElementById('hero-schedule-btn')?.addEventListener('click', () => {
    trackCrmEvent('cart_drawer_open', { page: 'home', label: 'hero-reserve', language: state.lang });
    setCheckoutStep(1);
    openCartDrawer();
  });

  // Scrolled Header Surface + Sticky Mobile Bottom Checkout Bar
  const siteHeader = document.getElementById('site-header');
  const stickyBar = document.getElementById('mobile-sticky-bar');
  const syncHeaderScroll = () => {
    if (siteHeader) {
      const scrolled = window.scrollY > 40;
      siteHeader.classList.toggle('bg-[#140F0C]/90', scrolled);
      siteHeader.classList.toggle('backdrop-blur-xl', scrolled);
      siteHeader.classList.toggle('border-b', scrolled);
      siteHeader.classList.toggle('border-[#D8A96B]/20', scrolled);
      siteHeader.classList.toggle('shadow-xl', scrolled);
    }
    if (stickyBar) {
      const showSticky = state.cartTouched && window.scrollY > 360;
      stickyBar.classList.toggle('translate-y-24', !showSticky);
      stickyBar.classList.toggle('opacity-0', !showSticky);
      stickyBar.classList.toggle('pointer-events-none', !showSticky);
    }
  };
  window.addEventListener('scroll', syncHeaderScroll, { passive: true });
  syncHeaderScroll();

  // Fleet Filters & Sort
  document.querySelectorAll('.marina-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.marinaFilter = btn.dataset.marina;
      state.fleetExpanded = false;
      updateFleetFilterPills(state);
      rerenderFleet();
    });
  });
  document.querySelectorAll('.price-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.priceFilter = btn.dataset.price;
      state.fleetExpanded = false;
      updateFleetFilterPills(state);
      rerenderFleet();
    });
  });
  document.querySelectorAll('.length-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.lengthFilter = btn.dataset.length;
      state.fleetExpanded = false;
      updateFleetFilterPills(state);
      rerenderFleet();
    });
  });
  document.getElementById('fleet-sort')?.addEventListener('change', (e) => {
    state.fleetSort = e.target.value;
    state.fleetExpanded = false;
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

  // Cart drawer & 2-Step Checkout controls
  document.getElementById('open-cart-btn')?.addEventListener('click', () => {
    trackCrmEvent('cart_drawer_open', { page: 'home', label: 'header-book-now', language: state.lang });
    setCheckoutStep(1);
    openCartDrawer();
  });
  document.getElementById('sticky-checkout-btn')?.addEventListener('click', () => {
    trackCrmEvent('cart_drawer_open', { page: 'home', label: 'mobile-sticky-bar', language: state.lang });
    setCheckoutStep(1);
    openCartDrawer();
  });
  document.getElementById('checkout-tab-1')?.addEventListener('click', () => setCheckoutStep(1));
  document.getElementById('checkout-tab-2')?.addEventListener('click', () => setCheckoutStep(2));
  document.getElementById('checkout-next-btn')?.addEventListener('click', () => setCheckoutStep(2));
  document.getElementById('checkout-back-btn')?.addEventListener('click', () => setCheckoutStep(1));
  document.getElementById('close-cart-btn')?.addEventListener('click', closeCartDrawer);
  document.getElementById('cart-backdrop')?.addEventListener('click', closeCartDrawer);
  document.getElementById('cart-browse-addons')?.addEventListener('click', closeCartDrawer);

  document.querySelectorAll('.dur-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.cart.duration = btn.dataset.hours;
      if (state.cart.duration === 'multiDay' && (!state.cart.endDate || state.cart.endDate <= state.cart.date)) {
        state.cart.endDate = getDefaultMultiDayEnd(state.cart.date);
      }
      syncBuilders();
    });
  });
  document.getElementById('cart-date')?.addEventListener('change', (e) => {
    state.cart.date = e.target.value;
    if (state.cart.duration === 'multiDay' && (!state.cart.endDate || state.cart.endDate <= state.cart.date)) {
      state.cart.endDate = getDefaultMultiDayEnd(state.cart.date);
    }
    syncBuilders();
  });
  document.getElementById('cart-end-date')?.addEventListener('change', (e) => {
    state.cart.endDate = e.target.value;
    syncBuilders();
  });
  document.getElementById('cart-start-time')?.addEventListener('change', (e) => {
    state.cart.startTime = e.target.value;
    syncBuilders();
  });
  document.getElementById('cart-guests')?.addEventListener('input', (e) => {
    state.cart.guests = Number(e.target.value);
    syncBuilders();
  });
  document.getElementById('cart-discount-toggle')?.addEventListener('change', (e) => {
    state.cart.firstCharterDiscount = e.target.checked;
    syncBuilders();
  });

  const charterForm = document.getElementById('charter-request-form');
  const confirmBox = document.getElementById('charter-confirmation');
  charterForm?.addEventListener('submit', async (e) => {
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
    const { lead: createdLead } = await submitCrmLead({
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

    const refEl = document.getElementById('charter-ref-id');
    if (refEl) refEl.textContent = createdLead?.leadId || 'OMM-CONFIRMED';
    document.getElementById('charter-whatsapp-link').href = buildWhatsAppQuoteUrl(state, contact);
    const friendlyConfirmDate = new Date(`${state.cart.date}T12:00:00`).toLocaleDateString(
      state.lang === 'es' ? 'es-US' : 'en-US',
      { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }
    );
    document.getElementById('charter-confirm-summary').textContent =
      state.lang === 'es'
        ? `Gracias, ${contact.name}. Solicitud registrada para ${quote.vessel.name} (${quote.vessel.marina}) el ${friendlyConfirmDate} a las ${state.cart.startTime}. Total estimado: $${quote.finalTotal.toLocaleString()}.`
        : `Thank you, ${contact.name}. Request logged for ${quote.vessel.name} (${quote.vessel.marina}) on ${friendlyConfirmDate} at ${state.cart.startTime}. Estimated total: $${quote.finalTotal.toLocaleString()}.`;

    charterForm.classList.add('hidden');
    confirmBox.classList.remove('hidden');
    refreshIcons();
    showToast(state.lang === 'es' ? 'Solicitud enviada a One Marine.' : 'Charter request sent to One Marine!');
  });

  document.getElementById('charter-new-btn')?.addEventListener('click', () => {
    setCheckoutStep(1);
  });

  document.getElementById('lang-toggle')?.addEventListener('click', () => {
    applyLanguage(state.lang === 'en' ? 'es' : 'en');
  });

  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
    document.getElementById('mobile-menu').classList.toggle('hidden');
  });
  document.querySelectorAll('.mobile-nav-link').forEach((l) => {
    l.addEventListener('click', () => document.getElementById('mobile-menu').classList.add('hidden'));
  });

  const offerModal = document.getElementById('offer-modal');
  const mgmtModal = document.getElementById('mgmt-modal');
  const openOffer = () => { offerModal.classList.remove('hidden'); setPalettePillHidden(true); };
  const closeOffer = () => { offerModal.classList.add('hidden'); setPalettePillHidden(false); };
  const openMgmt = () => { mgmtModal.classList.remove('hidden'); setPalettePillHidden(true); };
  const closeMgmt = () => { mgmtModal.classList.add('hidden'); setPalettePillHidden(false); };

  document.getElementById('open-offer-btn')?.addEventListener('click', openOffer);
  document.getElementById('mobile-offer-btn')?.addEventListener('click', () => {
    document.getElementById('mobile-menu').classList.add('hidden');
    openOffer();
  });
  document.getElementById('close-offer-modal')?.addEventListener('click', closeOffer);
  offerModal?.addEventListener('click', (e) => {
    if (e.target === offerModal) closeOffer();
  });
  document.getElementById('offer-form')?.addEventListener('submit', async (e) => {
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
    state.cartTouched = true;
    syncBuilders();
    closeOffer();
    e.target.reset();
    showToast(
      state.lang === 'es'
        ? '¡10% de descuento activado en Tu Reserva!'
        : '10% First-Charter Discount unlocked & applied!'
    );
  });

  document.getElementById('open-mgmt-modal')?.addEventListener('click', openMgmt);
  document.getElementById('mgmt-consult-inline')?.addEventListener('click', openMgmt);
  document.getElementById('close-mgmt-modal')?.addEventListener('click', closeMgmt);
  mgmtModal?.addEventListener('click', (e) => {
    if (e.target === mgmtModal) closeMgmt();
  });
  document.getElementById('mgmt-form')?.addEventListener('submit', async (e) => {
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
      setExpMenuOpen(false);
      closeOffer();
      closeMgmt();
      closeCartDrawer();
    }
  });

  // Apply deep-linked ?vessel=... & ?lang=es from occasion landing pages
  const urlParams = new URLSearchParams(window.location.search);
  const deepVessel = urlParams.get('vessel');
  if (deepVessel && FLEET.some((v) => v.id === deepVessel)) {
    state.cartTouched = true;
    state.cart.vesselId = deepVessel;
    cartSelect.value = deepVessel;
  }

  // Initial renders
  rerenderFleet();
  rerenderAddons();
  rerenderManagement();
  rerenderReviews();
  rerenderMarinasFaq();
  rerenderCart();
  hero.init();
  gateImages(document);
  initLuxuryScroll();
  installGlobalClickTracking('home');
  if (urlParams.get('lang') === 'es') {
    applyLanguage('es');
  } else {
    refreshIcons();
  }
  // Delegated fallback: any checkout-open control reopens the drawer even if
  // its direct listener was never attached (partial init / bfcache restore).
  // openCartDrawer is idempotent, so double-firing with a direct listener is harmless.
  document.addEventListener('click', (e) => {
    if (e.target?.closest?.('#open-cart-btn, #sticky-checkout-btn, #hero-schedule-btn, #cta-open-builder, .book-vessel-btn')) {
      setCheckoutStep(1);
      openCartDrawer();
    }
    if (e.target?.closest?.('.fleet-show-all-btn')) {
      state.fleetExpanded = !state.fleetExpanded;
      // "Show all" reveals every yacht in a grid — never a sideways
      // carousel claiming "9 of 9" (audit 2026-12-11).
      state.fleetView = 'grid';
      rerenderFleet();
    }
    if (e.target?.closest?.('.fleet-reset-filters-btn')) {
      state.marinaFilter = 'all';
      state.priceFilter = 'all';
      state.lengthFilter = 'all';
      state.fleetSort = 'featured';
      state.fleetExpanded = false;
      state.fleetView = 'grid';
      const sortSel = document.getElementById('fleet-sort');
      if (sortSel) sortSel.value = 'featured';
      updateFleetFilterPills(state);
      rerenderFleet();
    }
  });

  // bfcache restore: the restored page runs the JS bundle it was frozen with,
  // which can be a stale build after a deploy (stale images/code — this is
  // what made a stale check look like the current build). Force a fresh load
  // so the visitor always sees the current build.
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      window.location.reload();
    }
  });

  if ((deepVessel && FLEET.some((v) => v.id === deepVessel)) || window.location.hash === '#charter-builder') {
    setCheckoutStep(1);
    openCartDrawer();
  }
});
