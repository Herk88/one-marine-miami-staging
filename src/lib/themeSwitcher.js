// Clickable color-palette switcher for the client meeting: Hernan taps
// Brand / Navy / Light live in front of Julio + Kevin and they pick.
// Brand = the client's own guidelines (Midnight Navy hero/navbar, Warm
// Pearl body sections, Champagne Gold only on primary action buttons)
// and is the default. Themes are CSS overrides in main.css keyed on
// html[data-theme]; the choice persists in localStorage and applies to
// homepage + landings.
//
// Placement (2026-12-11 client-critique fix): bottom-RIGHT, lifted above
// the sticky mobile quote bar + safe-area, so it never sits on the hero
// CTAs / trust line (bottom-center), the sticky bar, or landing-page
// Configure buttons. It also hides entirely while the booking drawer or
// a modal is open (setPalettePillHidden) so it can never cover the
// drawer's Continue button. Still obvious + 44px tappable for the demo.
const THEMES = [
  { id: 'brand', label: 'Brand', swatch: 'linear-gradient(135deg,#0A1F33 55%,#C9A227 55%)' },
  { id: 'navy', label: 'Navy', swatch: 'linear-gradient(135deg,#0A1F33 55%,#2E86AB 55%)' },
  { id: 'light', label: 'Light', swatch: 'linear-gradient(135deg,#F0EEE9 55%,#14486B 55%)' },
];
const KEY = 'omm-theme';

export function setPalettePillHidden(hidden) {
  document.documentElement.classList.toggle('palette-pill-hidden', !!hidden);
}

export function initThemeSwitcher() {
  let current = 'brand';
  try {
    current = localStorage.getItem(KEY) || 'brand';
  } catch (_) {}
  if (!THEMES.some((t) => t.id === current)) current = 'brand';
  document.documentElement.dataset.theme = current;
  if (document.getElementById('theme-switcher')) return;

  const bar = document.createElement('div');
  bar.id = 'theme-switcher';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Color palette');
  bar.className =
    'fixed right-3 lg:right-5 bottom-[calc(env(safe-area-inset-bottom)+88px)] lg:bottom-5 z-[90] flex items-center gap-1 p-1.5 rounded-full bg-black/70 backdrop-blur-xl border border-white/20 shadow-2xl transition-all duration-300';
  bar.innerHTML =
    '<span class="hidden sm:block pl-3 pr-1 text-[10px] uppercase tracking-[0.18em] text-white/70 font-semibold">Palette</span>' +
    THEMES.map(
      (t) => `
      <button type="button" data-theme-btn="${t.id}" aria-pressed="${t.id === current}"
        class="flex items-center gap-1.5 pl-1.5 pr-3 min-h-[44px] rounded-full text-xs font-semibold transition-colors ${
          t.id === current ? 'bg-white text-black' : 'text-white hover:bg-white/15'
        }">
        <span class="w-5 h-5 rounded-full border border-white/40 shrink-0" style="background:${t.swatch}"></span>
        ${t.label}
      </button>`
    ).join('');
  document.body.appendChild(bar);

  bar.querySelectorAll('[data-theme-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      current = btn.dataset.themeBtn;
      document.documentElement.dataset.theme = current;
      try {
        localStorage.setItem(KEY, current);
      } catch (_) {}
      bar.querySelectorAll('[data-theme-btn]').forEach((b) => {
        const active = b.dataset.themeBtn === current;
        b.setAttribute('aria-pressed', String(active));
        b.className = b.className
          .replace(active ? 'text-white hover:bg-white/15' : 'bg-white text-black',
                   active ? 'bg-white text-black' : 'text-white hover:bg-white/15');
      });
    });
  });
}
