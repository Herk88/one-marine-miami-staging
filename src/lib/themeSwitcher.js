// Clickable color-palette switcher for the client meeting: Hernan taps
// Brand / Navy / Light live in front of Julio + Kevin and they pick.
// Brand = the client's own guidelines (Midnight Navy hero/navbar, Warm
// Pearl body sections, Champagne Gold only on primary action buttons)
// and is the default. Themes are CSS overrides in main.css keyed on
// html[data-theme]; the choice persists in localStorage and applies to
// homepage + landings.
//
// Placement (2026-12-11, Hernan: "On the top right menu. Hide it there
// inside."): NO floating pill — it sat over content/buttons. The three
// options live inside the top-right menu: a "Colors / Colores" section
// in the mobile hamburger menu, and on desktop a small palette button
// in the header's top-right actions opening a dropdown panel.
// Landing pages re-render their header on language toggle / FAQ, so
// initThemeSwitcher() is idempotent and re-mounts when its nodes were
// wiped. Whichever palette Julio/Kevin pick gets baked in afterwards
// and this switcher removed.
const THEMES = [
  { id: 'brand', label: 'Brand', swatch: 'linear-gradient(135deg,#0A1F33 55%,#C9A227 55%)' },
  { id: 'navy', label: 'Navy', swatch: 'linear-gradient(135deg,#0A1F33 55%,#2E86AB 55%)' },
  { id: 'light', label: 'Light', swatch: 'linear-gradient(135deg,#F0EEE9 55%,#14486B 55%)' },
];
const KEY = 'omm-theme';

// Kept for existing callers (drawer/gallery/modals): with the pill gone
// there is nothing floating to hide, so this is now a no-op.
export function setPalettePillHidden() {}

function currentTheme() {
  let current = 'brand';
  try {
    current = localStorage.getItem(KEY) || 'brand';
  } catch (_) {}
  // Legacy saved 'warm' (removed brown palette) and anything unknown
  // fall back to Brand.
  if (!THEMES.some((t) => t.id === current)) current = 'brand';
  return current;
}

function themeButtons(current) {
  return THEMES.map(
    (t) => `
      <button type="button" data-theme-btn="${t.id}" aria-pressed="${t.id === current}"
        class="flex-1 flex items-center justify-center gap-1.5 px-2 min-h-[44px] rounded-full text-xs font-semibold border transition-colors ${
          t.id === current
            ? 'bg-white text-black border-white'
            : 'text-white border-white/25 hover:bg-white/15'
        }">
        <span class="w-5 h-5 rounded-full border border-white/40 shrink-0" style="background:${t.swatch}"></span>
        ${t.label}
      </button>`
  ).join('');
}

function syncButtons(current) {
  document.querySelectorAll('[data-theme-btn]').forEach((b) => {
    const active = b.dataset.themeBtn === current;
    b.setAttribute('aria-pressed', String(active));
    b.className =
      'flex-1 flex items-center justify-center gap-1.5 px-2 min-h-[44px] rounded-full text-xs font-semibold border transition-colors ' +
      (active ? 'bg-white text-black border-white' : 'text-white border-white/25 hover:bg-white/15');
  });
}

export function initThemeSwitcher() {
  const current = currentTheme();
  document.documentElement.dataset.theme = current;
  if (document.querySelector('[data-theme-menu]')) {
    syncButtons(current);
    return;
  }

  const apply = (id) => {
    document.documentElement.dataset.theme = id;
    try {
      localStorage.setItem(KEY, id);
    } catch (_) {}
    syncButtons(id);
  };
  const wire = (root) => {
    root.querySelectorAll('[data-theme-btn]').forEach((btn) => {
      btn.addEventListener('click', () => apply(btn.dataset.themeBtn));
    });
  };

  // Mobile: "Colors / Colores" section inside the hamburger menu
  // (#mobile-menu on the homepage, #lp-mob-menu on landing pages).
  const mobileMenu =
    document.getElementById('mobile-menu') || document.getElementById('lp-mob-menu');
  if (mobileMenu) {
    const section = document.createElement('div');
    section.setAttribute('data-theme-menu', 'mobile');
    section.className = 'pt-3 mt-1 border-t border-white/15';
    section.innerHTML = `
      <div class="text-[10px] uppercase tracking-[0.22em] text-white/60 font-semibold px-1 mb-2">Colors / Colores</div>
      <div role="group" aria-label="Color palette" class="flex items-center gap-1.5">${themeButtons(current)}</div>`;
    mobileMenu.appendChild(section);
    wire(section);
  }

  // Desktop: palette button in the header top-right actions (just left
  // of the hamburger, which is hidden on lg) opening a dropdown panel.
  const hamburger =
    document.getElementById('mobile-menu-btn') || document.getElementById('lp-mob-btn');
  if (hamburger && hamburger.parentElement) {
    const wrap = document.createElement('div');
    wrap.setAttribute('data-theme-menu', 'desktop');
    wrap.className = 'relative hidden lg:block';
    wrap.innerHTML = `
      <button type="button" data-theme-toggle aria-expanded="false" aria-haspopup="true"
        aria-label="Colors / Colores" title="Colors / Colores"
        class="inline-flex items-center justify-center gap-1 min-w-[44px] min-h-[44px] px-2 rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 transition-colors">
        <span class="text-xs font-semibold">Colors</span>
        <span class="flex -space-x-1.5" aria-hidden="true">
          <span class="w-3.5 h-3.5 rounded-full border border-white/50" style="background:#0A1F33"></span>
          <span class="w-3.5 h-3.5 rounded-full border border-white/50" style="background:#C9A227"></span>
          <span class="w-3.5 h-3.5 rounded-full border border-white/50" style="background:#F0EEE9"></span>
        </span>
      </button>
      <div data-theme-panel class="hidden absolute right-0 top-full mt-2 w-[280px] z-50 rounded-2xl bg-[#0A1F33]/95 backdrop-blur-2xl border border-white/20 p-3 shadow-2xl">
        <div class="text-[10px] uppercase tracking-[0.22em] text-white/60 font-semibold px-1 mb-2">Colors / Colores</div>
        <div role="group" aria-label="Color palette" class="flex items-center gap-1.5">${themeButtons(current)}</div>
      </div>`;
    hamburger.parentElement.insertBefore(wrap, hamburger);
    wire(wrap);

    const toggle = wrap.querySelector('[data-theme-toggle]');
    const panel = wrap.querySelector('[data-theme-panel]');
    const close = () => {
      panel.classList.add('hidden');
      toggle.setAttribute('aria-expanded', 'false');
    };
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = panel.classList.toggle('hidden') === false;
      if (open) {
        document.getElementById('nav-exp-menu')?.classList.add('hidden');
        document.getElementById('lp-mob-menu')?.classList.add('hidden');
      }
      toggle.setAttribute('aria-expanded', String(open));
    });
    panel.addEventListener('click', (e) => e.stopPropagation());
    // One document-level closer, even across landing-page re-renders.
    if (!document.documentElement.dataset.themeMenuCloser) {
      document.documentElement.dataset.themeMenuCloser = '1';
      document.addEventListener('click', () => {
        document.querySelectorAll('[data-theme-panel]').forEach((p) => p.classList.add('hidden'));
        document
          .querySelectorAll('[data-theme-toggle]')
          .forEach((t) => t.setAttribute('aria-expanded', 'false'));
      });
      document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        document.querySelectorAll('[data-theme-panel]').forEach((p) => p.classList.add('hidden'));
        document
          .querySelectorAll('[data-theme-toggle]')
          .forEach((t) => t.setAttribute('aria-expanded', 'false'));
      });
    }
    void close;
  }
}
