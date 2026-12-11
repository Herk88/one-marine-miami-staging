import { gateImages } from '../lib/lazyImages.js';
import { setPalettePillHidden } from '../lib/themeSwitcher.js';

export function createGalleryModal({ refreshIcons, onBookVessel, getLang }) {
  const modal = document.getElementById('gallery-modal');
  const titleEl = document.getElementById('gallery-title');
  const subEl = document.getElementById('gallery-subtitle');
  const counterEl = document.getElementById('gallery-counter');
  const mainImg = document.getElementById('gallery-main-img');
  const thumbsEl = document.getElementById('gallery-thumbs');
  const closeBtn = document.getElementById('close-gallery-modal');
  const prevBtn = document.getElementById('gallery-prev-btn');
  const nextBtn = document.getElementById('gallery-next-btn');

  let currentPhotos = [];
  let currentTitle = '';
  let currentIndex = 0;
  let currentVessel = null;

  function renderFrame() {
    if (!currentPhotos.length) return;
    const src = currentPhotos[currentIndex];
    mainImg.src = src;
    mainImg.alt = `${currentTitle} — Photo ${currentIndex + 1}`;
    counterEl.textContent = `${currentIndex + 1} / ${currentPhotos.length}`;

    thumbsEl.querySelectorAll('button').forEach((btn, idx) => {
      const active = idx === currentIndex;
      btn.className = active
        ? 'shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 border-gold opacity-100 transition-all'
        : 'shrink-0 w-16 h-12 rounded-lg overflow-hidden border border-white/15 opacity-55 hover:opacity-100 transition-all';
      if (active) {
        btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    });
  }

  function open(title, subtitle, photos, startIndex = 0, vessel = null) {
    if (!photos || !photos.length) return;
    currentTitle = title;
    currentPhotos = photos;
    currentIndex = Math.max(0, Math.min(photos.length - 1, startIndex));

    titleEl.textContent = title;
    subEl.textContent = subtitle || 'Photo Gallery';
    currentVessel = vessel;
    const isEs = getLang && getLang() === 'es';
    const specsEl = document.getElementById('gallery-specs');
    const bookBtn = document.getElementById('gallery-book-btn');
    if (specsEl) {
      specsEl.classList.toggle('hidden', !vessel);
      if (vessel) {
        specsEl.textContent = `${vessel.length} FT · ${isEs ? `Hasta ${vessel.guests} invitados` : `Up to ${vessel.guests} guests`} · ${vessel.marina} · ${isEs ? 'Desde' : 'From'} $${vessel.price.toLocaleString()} (4h)`;
      }
    }
    if (bookBtn) {
      bookBtn.classList.toggle('hidden', !vessel);
      bookBtn.textContent = isEs ? 'Reservar / Personalizar Este Yate' : 'Book / Customize This Yacht';
    }

    thumbsEl.innerHTML = currentPhotos
      .map(
        (p, idx) => `
          <button type="button" data-idx="${idx}" aria-label="View photo ${idx + 1}">
            <img data-src="${p}" loading="lazy" decoding="async" alt="${title} thumbnail ${idx + 1}" class="w-full h-full object-cover" />
          </button>
        `
      )
      .join('');

    thumbsEl.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentIndex = Number(btn.dataset.idx);
        renderFrame();
      });
    });

    renderFrame();
    setPalettePillHidden(true);
    modal.classList.remove('hidden');
    gateImages(thumbsEl);
    refreshIcons();
  }

  function close() {
    setPalettePillHidden(false);
    modal.classList.add('hidden');
  }

  function next() {
    if (!currentPhotos.length) return;
    currentIndex = (currentIndex + 1) % currentPhotos.length;
    renderFrame();
  }

  function prev() {
    if (!currentPhotos.length) return;
    currentIndex = (currentIndex - 1 + currentPhotos.length) % currentPhotos.length;
    renderFrame();
  }

  document.getElementById('gallery-book-btn')?.addEventListener('click', () => {
    if (!currentVessel || !onBookVessel) return;
    const id = currentVessel.id;
    close();
    onBookVessel(id);
  });
  closeBtn.addEventListener('click', close);
  nextBtn.addEventListener('click', next);
  prevBtn.addEventListener('click', prev);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });

  window.addEventListener('keydown', (e) => {
    if (modal.classList.contains('hidden')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') next();
    else if (e.key === 'ArrowLeft') prev();
  });

  return { open, close };
}
