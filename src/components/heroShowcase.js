import gsap from 'gsap';
import { createIcons, icons } from 'lucide';
import { FLEET } from '../data/catalog.js';

export function createHeroShowcase(_state) {
  let activeVesselId = '65ft-azimut-lchaim';
  let previewingStaticBg = false;
  let isVideoPaused = false;

  const updatePreviewName = (vessel) => {
    const v = vessel || FLEET.find((f) => f.id === activeVesselId) || FLEET[0];
    activeVesselId = v.id;
    const nameEl = document.getElementById('hero-caption-name');
    if (nameEl) nameEl.textContent = v.name;
  };

  const updateVideoControls = () => {
    const toggleBtn = document.getElementById('hero-video-toggle');
    const toggleIcon = document.getElementById('hero-video-toggle-icon');
    const previewBar = document.getElementById('hero-preview-bar');

    if (toggleIcon) {
      const iconName = previewingStaticBg || isVideoPaused ? 'play' : 'pause';
      toggleIcon.innerHTML = `<i data-lucide="${iconName}" class="w-3.5 h-3.5"></i>`;
      createIcons({ icons });
    }
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(isVideoPaused));
    }
    if (previewBar) {
      previewBar.classList.toggle('hidden', !previewingStaticBg);
      previewBar.classList.toggle('inline-flex', previewingStaticBg);
    }
  };

  function returnToLiveVideo() {
    previewingStaticBg = false;
    const videoEl = document.getElementById('hero-video');
    const imgA = document.getElementById('hero-img-a');
    if (imgA) {
      imgA.classList.remove('opacity-100', 'hero-ken-burns');
      imgA.classList.add('opacity-0');
    }
    if (videoEl) {
      videoEl.classList.remove('opacity-0');
      videoEl.classList.add('opacity-100');
      if (!isVideoPaused) videoEl.play().catch(() => {});
    }
    updateVideoControls();
  }

  function loadVessel(vesselId, { showInBackground = true } = {}) {
    const v = FLEET.find((f) => f.id === vesselId);
    if (!v) return;
    updatePreviewName(v);

    if (showInBackground) {
      previewingStaticBg = true;
      const videoEl = document.getElementById('hero-video');
      const imgA = document.getElementById('hero-img-a');
      if (videoEl) {
        videoEl.classList.remove('opacity-100');
        videoEl.classList.add('opacity-0');
      }
      if (imgA) {
        imgA.src = v.img;
        imgA.alt = v.name;
        imgA.classList.remove('hero-ken-burns', 'opacity-0');
        void imgA.offsetWidth;
        imgA.classList.add('hero-ken-burns', 'opacity-100');
      }
      updateVideoControls();
    }
  }

  function toggleVideoPlayback() {
    const videoEl = document.getElementById('hero-video');
    if (!videoEl) return;
    if (previewingStaticBg) {
      isVideoPaused = false;
      returnToLiveVideo();
      return;
    }
    if (videoEl.paused) {
      isVideoPaused = false;
      videoEl.play().catch(() => {});
    } else {
      isVideoPaused = true;
      videoEl.pause();
    }
    updateVideoControls();
  }

  function runEntranceAnimation() {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const tl = gsap.timeline({ delay: 0.45 });
    tl.from('.hero-anim-left', { y: 16, opacity: 0, duration: 0.7, ease: 'power3.out' }).from(
      '.hero-anim-bottom',
      { y: 16, opacity: 0, duration: 0.65, ease: 'power3.out' },
      '-=0.5'
    );
  }

  function renderLanguage() {
    updatePreviewName();
    updateVideoControls();
  }

  function init() {
    const videoEl = document.getElementById('hero-video');
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (videoEl) {
      if (reduced) {
        isVideoPaused = true;
        videoEl.pause();
      } else {
        videoEl.muted = true;
        videoEl.play().catch(() => {});
      }
    }

    document.getElementById('hero-video-toggle')?.addEventListener('click', toggleVideoPlayback);
    document.getElementById('hero-return-video')?.addEventListener('click', returnToLiveVideo);

    updatePreviewName(FLEET.find((f) => f.id === activeVesselId));
    updateVideoControls();
    runEntranceAnimation();
  }

  return {
    init,
    loadVessel,
    renderLanguage,
    returnToLiveVideo,
  };
}
