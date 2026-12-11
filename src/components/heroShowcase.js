import { refreshIcons } from '../lib/icons.js';
import { FLEET } from '../data/catalog.js';

const DESKTOP_VIDEO = '/media/hero/hero-video.mp4?v=2';
const DESKTOP_POSTER = '/media/hero/hero-poster.jpg?v=2';
const MOBILE_VIDEO = '/media/hero/hero-video-mobile.mp4?v=1';
const MOBILE_POSTER = '/media/hero/hero-poster-mobile.jpg?v=1';

export function createHeroShowcase(_state) {
  let activeVesselId = '65ft-azimut-lchaim';
  let previewingStaticBg = false;
  let isVideoPaused = false;
  let activeSourceUrl = '';
  // The hero video file is only fetched when this is true. On phones it
  // stays false until the visitor taps play: decoding a looping video on
  // top of the page's photos blows the iOS decoded-image memory budget and
  // the photos paint black. Phones get the poster photo instead.
  let videoLoaded = false;
  let userRequestedVideo = false;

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
      imgA.src = isMobileViewport() ? MOBILE_POSTER : DESKTOP_POSTER;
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
    const targetSrc = isMobile ? MOBILE_VIDEO : DESKTOP_VIDEO;
    const targetPoster = isMobile ? MOBILE_POSTER : DESKTOP_POSTER;

    videoEl.muted = true;
    videoEl.defaultMuted = true;
    videoEl.playsInline = true;
    videoEl.setAttribute('playsinline', '');
    videoEl.setAttribute('webkit-playsinline', '');

    // Phones: poster photo only, no video download/decode until tapped.
    if (isMobile && !userRequestedVideo) {
      videoEl.pause();
      if (!previewingStaticBg) showPoster();
      isVideoPaused = true;
      updateVideoControls();
      return;
    }

    if (activeSourceUrl !== targetSrc) {
      activeSourceUrl = targetSrc;
      videoLoaded = true;
      videoEl.poster = targetPoster;
      videoEl.src = targetSrc;
      videoEl.load();
    }

    if (!previewingStaticBg) showVideo();
    if (autoplay && !isVideoPaused && !previewingStaticBg) {
      // If autoplay is blocked, fall back to the poster photo (with slow
      // zoom) instead of a paused video showing a play button.
      videoEl.play().catch(() => {
        isVideoPaused = true;
        showPoster();
        updateVideoControls();
      });
    }
  }

  function returnToLiveVideo() {
    previewingStaticBg = false;
    const videoEl = document.getElementById('hero-video');
    if (!videoLoaded) {
      // Video was never fetched (phone poster state) — back to the poster.
      showPoster();
      isVideoPaused = true;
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
      // Phone poster state: explicit tap loads and plays the video.
      userRequestedVideo = true;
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
    if (videoEl) {
      if (reduced) {
        // Reduced motion: poster photo only, no video download.
        isVideoPaused = true;
        showPoster();
      } else {
        syncVideoSource({ autoplay: true });
      }
    }

    const mobileMq = window.matchMedia && window.matchMedia('(max-width: 639px)');
    if (mobileMq) {
      const onMqChange = () => syncVideoSource({ autoplay: !reduced });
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
