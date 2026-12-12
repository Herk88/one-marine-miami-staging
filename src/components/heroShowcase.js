import { refreshIcons } from '../lib/icons.js';
import { FLEET } from '../data/catalog.js';

// Hernan's new hero (Drive "website videos to use", 2026-12-11):
// Miami skyline sunset orbit. Optimized binaries live in
// public/media/hero/hero-skyline*.mp4 — NOTE they cannot be pushed via
// Muse's text-only GitHub connector; until Gemini/Hernan commits them,
// the error fallback below keeps the previous hero looping live.
const DESKTOP_VIDEO = '/media/hero/hero-skyline.mp4?v=1';
const DESKTOP_POSTER = '/media/hero/hero-skyline-poster.jpg?v=1';
const MOBILE_VIDEO = '/media/hero/hero-skyline-mobile.mp4?v=1';
const MOBILE_POSTER = '/media/hero/hero-skyline-poster-mobile.jpg?v=1';
const FALLBACK_DESKTOP_VIDEO = '/media/hero/hero-video.mp4?v=2';
const FALLBACK_DESKTOP_POSTER = '/media/hero/hero-poster.jpg?v=2';
const FALLBACK_MOBILE_VIDEO = '/media/hero/hero-video-mobile.mp4?v=1';
const FALLBACK_MOBILE_POSTER = '/media/hero/hero-poster-mobile.jpg?v=1';
let heroFellBack = false;

export function createHeroShowcase(_state) {
  let activeVesselId = '65ft-azimut-lchaim';
  let previewingStaticBg = false;
  let isVideoPaused = false;
  let activeSourceUrl = '';
  // Hernan correction 2026-12-11: hero is a LOOPING VIDEO on desktop AND
  // mobile (mobile uses the lightweight hero-video-mobile.mp4). Poster is
  // fallback only while loading / reduced-motion / data-saver.
  let videoLoaded = false;

  const isMobileViewport = () =>
    !!(window.matchMedia && window.matchMedia('(max-width: 639px)').matches);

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
      refreshIcons();
    }
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(isVideoPaused));
    }
    if (previewBar) {
      previewBar.classList.toggle('hidden', !previewingStaticBg);
      previewBar.classList.toggle('inline-flex', previewingStaticBg);
    }
  };

  function showPoster() {
    const videoEl = document.getElementById('hero-video');
    const imgA = document.getElementById('hero-img-a');
    if (videoEl) {
      videoEl.classList.remove('opacity-100');
      videoEl.classList.add('opacity-0');
    }
    if (imgA) {
      imgA.onerror = () => {
        imgA.onerror = null;
        imgA.src = isMobileViewport() ? FALLBACK_MOBILE_POSTER : FALLBACK_DESKTOP_POSTER;
      };
      imgA.src = heroFellBack
        ? (isMobileViewport() ? FALLBACK_MOBILE_POSTER : FALLBACK_DESKTOP_POSTER)
        : (isMobileViewport() ? MOBILE_POSTER : DESKTOP_POSTER);
      imgA.classList.remove('opacity-0');
      // Slow zoom + drift on the hero photo (mobile poster especially):
      // visible movement, transform-only (2026-12-11 Hernan request).
      imgA.classList.add('opacity-100', 'hero-ken-burns');
    }
  }

  function showVideo() {
    const videoEl = document.getElementById('hero-video');
    const imgA = document.getElementById('hero-img-a');
    if (imgA) {
      imgA.classList.remove('opacity-100', 'hero-ken-burns');
      imgA.classList.add('opacity-0');
    }
    if (videoEl) {
      videoEl.classList.remove('opacity-0');
      videoEl.classList.add('opacity-100');
    }
  }

  function syncVideoSource({ autoplay = true } = {}) {
    const videoEl = document.getElementById('hero-video');
    if (!videoEl) return;

    const isMobile = isMobileViewport();
    const targetSrc = heroFellBack
      ? (isMobile ? FALLBACK_MOBILE_VIDEO : FALLBACK_DESKTOP_VIDEO)
      : (isMobile ? MOBILE_VIDEO : DESKTOP_VIDEO);
    const targetPoster = heroFellBack
      ? (isMobile ? FALLBACK_MOBILE_POSTER : FALLBACK_DESKTOP_POSTER)
      : (isMobile ? MOBILE_POSTER : DESKTOP_POSTER);

    videoEl.muted = true;
    videoEl.defaultMuted = true;
    videoEl.playsInline = true;
    videoEl.setAttribute('playsinline', '');
    videoEl.setAttribute('webkit-playsinline', '');

    if (activeSourceUrl !== targetSrc) {
      activeSourceUrl = targetSrc;
      videoLoaded = true;
      videoEl.poster = targetPoster;
      videoEl.src = targetSrc;
      videoEl.load();
    }

    if (!previewingStaticBg) showVideo();
    if (autoplay && !isVideoPaused && !previewingStaticBg) {
      // Muted + playsinline autoplay is allowed on iOS/Android/desktop.
      // Retry once muted; poster only if the browser still refuses.
      videoEl.muted = true;
      videoEl.play().catch(() => {
        videoEl.muted = true;
        videoEl.play().catch(() => {
          isVideoPaused = true;
          showPoster();
          updateVideoControls();
        });
      });
    }
  }

  function returnToLiveVideo() {
    previewingStaticBg = false;
    const videoEl = document.getElementById('hero-video');
    if (!videoLoaded) {
      syncVideoSource({ autoplay: true });
    } else {
      showVideo();
      if (videoEl && !isVideoPaused) videoEl.play().catch(() => {});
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
    if (!videoLoaded) {
      isVideoPaused = false;
      syncVideoSource({ autoplay: true });
      updateVideoControls();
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

  // No entrance fade: headline + CTAs are static HTML and must be visible
  // on first paint (2026-12-11 critique: text faded in seconds late on
  // phones, leaving an empty navy hero with no call to action).

  function renderLanguage() {
    updatePreviewName();
    updateVideoControls();
  }

  function init() {
    const videoEl = document.getElementById('hero-video');
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const saveData = !!(navigator.connection && navigator.connection.saveData);
    if (videoEl) {
      videoEl.addEventListener('error', () => {
        if (!heroFellBack) {
          heroFellBack = true;
          activeSourceUrl = '';
          syncVideoSource({ autoplay: true });
        }
      }, true);
      if (reduced || saveData) {
        // Reduced-motion / data-saver: poster photo only, no download.
        isVideoPaused = true;
        showPoster();
      } else {
        syncVideoSource({ autoplay: true });
      }
    }

    const mobileMq = window.matchMedia && window.matchMedia('(max-width: 639px)');
    if (mobileMq) {
      const onMqChange = () => syncVideoSource({ autoplay: !reduced && !saveData });
      if (mobileMq.addEventListener) {
        mobileMq.addEventListener('change', onMqChange);
      } else if (mobileMq.addListener) {
        mobileMq.addListener(onMqChange);
      }
    }

    document.getElementById('hero-video-toggle')?.addEventListener('click', toggleVideoPlayback);
    document.getElementById('hero-return-video')?.addEventListener('click', returnToLiveVideo);

    updatePreviewName(FLEET.find((f) => f.id === activeVesselId));
    updateVideoControls();
  }

  return {
    init,
    loadVessel,
    renderLanguage,
    returnToLiveVideo,
  };
}
