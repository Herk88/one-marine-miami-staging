import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CHARTER_PACKAGES, FLEET, REVEAL_CHAPTERS } from '../data/catalog.js';
import { I18N } from '../data/i18n.js';

gsap.registerPlugin(ScrollTrigger);

let scrollTriggersInitialized = false;

export function renderVesselReveal({
  state,
  onInspect3D,
  onBookVessel,
  onOpenGallery,
  onSelectPackage,
  refreshIcons,
}) {
  const isEs = state.lang === 'es';
  const t = I18N[state.lang];
  const stageEl = document.getElementById('reveal-stage');
  const chaptersEl = document.getElementById('reveal-chapters');
  const pkgsEl = document.getElementById('charter-packages-grid');
  if (!stageEl || !chaptersEl || !pkgsEl) return;

  function setActiveChapter(idx) {
    const ch = REVEAL_CHAPTERS[idx] || REVEAL_CHAPTERS[0];
    const v = FLEET.find((f) => f.id === ch.vesselId) || FLEET[7];

    const imgEl = document.getElementById('reveal-stage-img');
    if (imgEl && imgEl.getAttribute('src') !== ch.img) {
      imgEl.style.opacity = '0.35';
      imgEl.src = ch.img;
      imgEl.alt = v.name;
      requestAnimationFrame(() => {
        imgEl.style.opacity = '1';
      });
    }
    const insetImgEl = document.getElementById('reveal-inset-img');
    if (insetImgEl) {
      insetImgEl.src = v.photos[1] || v.img;
      insetImgEl.alt = `${v.name} preview`;
    }
    document.getElementById('reveal-stage-badge').textContent = isEs ? ch.badgeEs : ch.badge;
    document.getElementById('reveal-stage-name').textContent = v.name;
    document.getElementById('reveal-stage-specs').textContent = (isEs ? v.specsEs : v.specs).slice(0, 3).join(' · ');
    document.getElementById('reveal-stage-progress').style.width = `${((idx + 1) / REVEAL_CHAPTERS.length) * 100}%`;

    const btn3d = document.getElementById('reveal-btn-3d');
    const btnGal = document.getElementById('reveal-btn-gallery');
    const btnBook = document.getElementById('reveal-btn-book');
    const insetWrap = document.getElementById('reveal-inset-wrap');
    if (btn3d) btn3d.dataset.vesselId = v.id;
    if (btnGal) btnGal.dataset.vesselId = v.id;
    if (btnBook) btnBook.dataset.vesselId = v.id;
    if (insetWrap) insetWrap.dataset.vesselId = v.id;

    chaptersEl.querySelectorAll('.reveal-chapter-card').forEach((card, cIdx) => {
      const active = cIdx === idx;
      card.className = active
        ? 'reveal-chapter-card cursor-pointer rounded-2xl p-5 sm:p-6 transition-all bg-[#2C211A] border border-[#D8A96B]/60 shadow-2xl'
        : 'reveal-chapter-card cursor-pointer rounded-2xl p-5 sm:p-6 transition-all bg-[#241B15] border border-white/10 opacity-65 hover:opacity-100';
    });
  }

  chaptersEl.innerHTML = REVEAL_CHAPTERS.map(
    (ch, idx) => `
      <article data-chapter-idx="${idx}" class="reveal-chapter-card cursor-pointer rounded-2xl p-5 sm:p-6 transition-all ${
        idx === 0 ? 'bg-[#2C211A] border border-[#D8A96B]/60 shadow-2xl' : 'bg-[#241B15] border border-white/10 opacity-65 hover:opacity-100'
      }">
        <div class="flex items-center justify-between gap-2 mb-1.5">
          <span class="text-[11px] uppercase tracking-[0.22em] text-[#D8A96B] font-semibold">${isEs ? ch.kickerEs : ch.kicker}</span>
          <span class="font-luxury text-xl text-[#F3D9AD]/70 font-medium">${ch.index}</span>
        </div>
        <h3 class="font-luxury text-2xl sm:text-3xl font-medium text-[#FAF3E8]">${isEs ? ch.titleEs : ch.title}</h3>
        <p class="text-xs sm:text-sm text-white/70 mt-2 leading-relaxed">${isEs ? ch.bodyEs : ch.body}</p>
      </article>
    `
  ).join('');

  chaptersEl.querySelectorAll('.reveal-chapter-card').forEach((card) => {
    card.addEventListener('click', () => setActiveChapter(Number(card.dataset.chapterIdx)));
  });

  // Wire stage buttons (safe to re-bind on rerender via onclick)
  const btn3d = document.getElementById('reveal-btn-3d');
  const btnGal = document.getElementById('reveal-btn-gallery');
  const btnBook = document.getElementById('reveal-btn-book');
  const insetWrap = document.getElementById('reveal-inset-wrap');
  const openActiveGal = (id) => {
    const v = FLEET.find((f) => f.id === id);
    if (v) onOpenGallery(v.name, `${v.marina} · ${v.photos.length} ${isEs ? 'Fotos' : 'Photos'}`, v.photos);
  };
  if (btn3d) btn3d.onclick = () => onInspect3D(btn3d.dataset.vesselId);
  if (btnGal) btnGal.onclick = () => openActiveGal(btnGal.dataset.vesselId);
  if (insetWrap) insetWrap.onclick = () => openActiveGal(insetWrap.dataset.vesselId);
  if (btnBook) btnBook.onclick = () => onBookVessel(btnBook.dataset.vesselId);

  setActiveChapter(0);

  // GSAP ScrollTrigger binding (runs once, respects prefers-reduced-motion)
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!scrollTriggersInitialized && !reducedMotion) {
    scrollTriggersInitialized = true;
    REVEAL_CHAPTERS.forEach((_, idx) => {
      const el = chaptersEl.querySelector(`[data-chapter-idx="${idx}"]`);
      if (!el) return;
      ScrollTrigger.create({
        trigger: el,
        start: 'top 62%',
        end: 'bottom 38%',
        onEnter: () => setActiveChapter(idx),
        onEnterBack: () => setActiveChapter(idx),
      });
    });
  } else if (scrollTriggersInitialized) {
    ScrollTrigger.refresh();
  }

  // Signature Voyages (Photography-Backed Package Cards)
  const pkgPhotos = {
    '4h': '/media/fleet/50ft-sea-ray/photo-01.jpg',
    '6h': '/media/fleet/65ft-azimut-lchaim/0001.jpg',
    fullDay: '/media/fleet/105ft-dominator-senay/7593brochure1-1.jpeg',
  };
  const activeVessel = FLEET.find((f) => f.id === state.cart.vesselId) || FLEET[7];
  pkgsEl.innerHTML = CHARTER_PACKAGES.map((pkg) => {
    const pkgRate = activeVessel.rates[pkg.duration] ?? activeVessel.rates['4h'];
    const imgSrc = pkgPhotos[pkg.duration] || '/media/fleet/80ft-azimut/1.jpg';
    return `
      <div class="rounded-xl overflow-hidden flex flex-col justify-between transition-all ${
        pkg.featured ? 'bg-[#2C211A] border border-[#D8A96B]/60 shadow-2xl' : 'bg-[#241B15] border border-white/12 hover:border-[#D8A96B]/35'
      }">
        <div>
          <div class="relative h-40 overflow-hidden bg-[#140F0C]">
            <img src="${imgSrc}" alt="${isEs ? pkg.titleEs : pkg.title}" class="w-full h-full object-cover" />
            <div class="absolute inset-0 bg-gradient-to-t from-[#241B15] via-black/25 to-transparent"></div>
            <div class="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
              <span class="px-3 py-1 rounded-full text-[10px] uppercase tracking-wider font-semibold ${
                pkg.featured ? 'bg-[#D8A96B] text-[#140F0C]' : 'bg-[#140F0C]/80 border border-white/15 text-[#F3D9AD]'
              }">${isEs ? pkg.badgeEs : pkg.badge}</span>
              <span class="px-2.5 py-1 rounded-full bg-[#140F0C]/75 text-[11px] font-medium text-white/80">${isEs ? pkg.durationLabelEs : pkg.durationLabel}</span>
            </div>
          </div>
          <div class="p-6 pb-4">
            <h4 class="font-luxury text-2xl sm:text-3xl font-normal text-[#FAF3E8]">${isEs ? pkg.titleEs : pkg.title}</h4>
            <p class="text-xs text-white/65 mt-2 leading-relaxed">${isEs ? pkg.descEs : pkg.desc}</p>
          </div>
        </div>
        <div class="px-6 pb-6 pt-4 border-t border-[#D8A96B]/15 flex items-center justify-between gap-2">
          <div>
            <div class="text-[10px] uppercase tracking-wider text-white/50">${activeVessel.name}</div>
            <div class="font-luxury text-2xl font-normal text-[#F3D9AD]">$${pkgRate.toLocaleString()}</div>
          </div>
          <button type="button" data-pkg-dur="${pkg.duration}" class="select-pkg-btn px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
            pkg.featured
              ? 'bg-[#D8A96B] text-[#140F0C] hover:bg-[#F3D9AD]'
              : 'bg-white/10 text-[#FAF3E8] hover:bg-[#D8A96B] hover:text-[#140F0C]'
          }">
            ${t.pkg_cta}
          </button>
        </div>
      </div>
    `;
  }).join('');

  pkgsEl.querySelectorAll('.select-pkg-btn').forEach((btn) => {
    btn.addEventListener('click', () => onSelectPackage(btn.dataset.pkgDur));
  });

  refreshIcons();
}
