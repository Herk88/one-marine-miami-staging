// Y.CO-style luxury scrolling (Hernan's reference: https://y.co/, 2026-12-11).
// Style only — our Brand palette, our content. Lightweight by design:
// IntersectionObserver reveals (transform/opacity), rAF parallax on the two
// full-bleed photo breaks, stats count-up, header solid-on-scroll.
// prefers-reduced-motion disables everything; content is visible if JS fails
// (hidden state is only ever added by this module, with a reveal fallback).

const REDUCED = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Elements that fade + rise as they enter. Cards stagger via --lux-delay.
const REVEAL_SELECTORS = [
  'main section h2',
  'main section h3',
  '.lux-reveal',
  '#fleet-grid > *',
  '#addons-grid > *',
  '.occasion-card',
  '.trust-card',
].join(',');

export function initLuxuryScroll() {
  // Lazy below-fold videos (Hernan's marina departure): fetch+play only
  // near viewport, pause off-screen. If the binary is not deployed yet
  // (404), remove the video so the photo beneath shows — never a void.
  const lazyVideos = document.querySelectorAll('video[data-lazy-video]');
  if (lazyVideos.length && 'IntersectionObserver' in window) {
    const vio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        const v = e.target;
        if (e.isIntersecting) {
          if (!v.src) {
            v.addEventListener('error', () => v.remove(), true);
            v.addEventListener('canplay', () => v.classList.replace('opacity-0', 'opacity-100'));
            v.src = v.dataset.lazyVideo;
          }
          v.muted = true;
          v.play().catch(() => {});
        } else if (v.src) {
          v.pause();
        }
      });
    }, { rootMargin: '240px' });
    lazyVideos.forEach((v) => vio.observe(v));
  }

  if (typeof window === 'undefined' || REDUCED()) return;
  document.documentElement.classList.add('lux-motion');

  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('lux-in');
            io.unobserve(e.target);
          }
        }
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
    : null;

  const tag = (root) => {
    root.querySelectorAll(REVEAL_SELECTORS).forEach((el) => {
      if (el.classList.contains('lux-reveal-init')) return;
      // Never hide hero content or anything already on screen at tag time
      // (dynamic re-renders: fleet filters, language toggle).
      if (el.closest('#studio-3d, header, #cart-drawer, .lp-hero')) return;
      el.classList.add('lux-reveal-init');
      const siblings = el.parentElement
        ? [...el.parentElement.children].filter((c) => c.classList.contains('lux-reveal-init'))
        : [];
      const idx = Math.max(0, siblings.indexOf(el));
      el.style.setProperty('--lux-delay', `${Math.min(idx, 8) * 70}ms`);
      const r = el.getBoundingClientRect();
      if (!io || (r.top < window.innerHeight && r.bottom > 0)) {
        requestAnimationFrame(() => el.classList.add('lux-in'));
      } else {
        io.observe(el);
      }
    });
  };
  tag(document);

  // Tag dynamically rendered cards (fleet/addons/reviews re-renders).
  if ('MutationObserver' in window) {
    let queued = false;
    new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; tag(document); });
    }).observe(document.body, { childList: true, subtree: true });
  }

  // Fallback: nothing stays hidden if the observer ever fails.
  setTimeout(() => {
    document.querySelectorAll('.lux-reveal-init:not(.lux-in)').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 1.5) el.classList.add('lux-in');
    });
  }, 4000);

  // Parallax on full-bleed photo breaks (transform only, capped).
  const parallaxEls = [...document.querySelectorAll('[data-parallax]')];
  const header = document.getElementById('site-header');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const vh = window.innerHeight;
      for (const el of parallaxEls) {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) continue;
        const progress = (r.top + r.height / 2 - vh / 2) / vh; // -1..1
        el.style.transform = `translateY(${(-progress * 48).toFixed(1)}px) scale(1.14)`;
      }
      if (header) header.classList.toggle('lux-header-solid', window.scrollY > vh * 0.72);
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Stats count-up, ending exactly on the real values.
  document.querySelectorAll('[data-countup]').forEach((el) => {
    const target = parseInt(el.getAttribute('data-countup'), 10);
    if (!Number.isFinite(target)) return;
    const run = () => {
      const t0 = performance.now();
      const step = (t) => {
        const p = Math.min(1, (t - t0) / 1400);
        el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if (io) {
      const once = new IntersectionObserver((es) => {
        if (es.some((e) => e.isIntersecting)) { once.disconnect(); run(); }
      }, { threshold: 0.4 });
      once.observe(el);
    } else run();
  });
}
