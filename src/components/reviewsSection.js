import { CREDENTIALS, REVIEWS, OCCASION_HIGHLIGHTS, REVIEW_STATS, GOOGLE_REVIEW_URL } from '../data/reviews.js';
import { gateImages } from '../lib/lazyImages.js';
import { heroSrc } from '../lib/heroSrc.js';

function renderStars(count = 5) {
  return Array.from({ length: count })
    .map(() => `<i data-lucide="star" class="review-star"></i>`)
    .join('');
}

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderAuthorMonogram(author) {
  const initials = String(author || 'OM')
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return `
    <div class="author-monogram w-11 h-11 rounded-full shrink-0 flex items-center justify-center" aria-hidden="true">
      <span class="text-sm font-semibold tracking-wide">${escapeHtml(initials)}</span>
    </div>
  `;
}

function renderCredentialBadge(icon) {
  return `
    <div class="trust-icon-badge w-11 h-11 rounded-xl shrink-0 flex items-center justify-center">
      <i data-lucide="${escapeHtml(icon)}" class="w-5 h-5"></i>
    </div>
  `;
}

export function renderReviewsSection({ state, refreshIcons }) {
  const isEs = state.lang === 'es';
  const credEl = document.getElementById('reviews-credentials');
  const featuredEl = document.getElementById('reviews-featured');
  const gridEl = document.getElementById('reviews-grid');
  if (!credEl || !featuredEl || !gridEl) return;

  credEl.innerHTML = CREDENTIALS.map((c) => {
    const copy = isEs ? c.es : c.en;
    return `
      <div class="bg-white border border-[#D8A96B]/20 rounded-2xl p-5 flex items-start gap-3.5">
        ${renderCredentialBadge(c.icon)}
        <div>
          <div class="text-sm font-semibold text-[#140F0C]">${copy.title}</div>
          <div class="text-xs text-[#140F0C]/60 mt-0.5 leading-snug">${copy.sub}</div>
        </div>
      </div>
    `;
  }).join('');

  const featured = REVIEWS.find((r) => r.featured) || REVIEWS[0];
  const fCopy = isEs ? featured.es : featured.en;

  featuredEl.innerHTML = `
    <div class="bg-white border border-[#D8A96B]/30 rounded-3xl p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div class="lg:col-span-4 space-y-4">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D8A96B]/15 border border-[#D8A96B]/35 text-[11px] uppercase tracking-[0.2em] text-[#9A7434] font-semibold">
          ${isEs ? `Verificado en ${REVIEW_STATS.source} · ${REVIEW_STATS.count} Reseñas` : `${REVIEW_STATS.source} Verified · ${REVIEW_STATS.count} Reviews`}
        </div>
        <div class="flex items-baseline gap-3">
          <span class="font-luxury text-6xl sm:text-7xl font-normal text-[#140F0C]">${REVIEW_STATS.rating}</span>
          <div class="space-y-1">
            <div class="review-stars flex items-center gap-1" aria-label="5 out of 5 stars">${renderStars(5)}</div>
            <p class="text-xs text-[#140F0C]/60">${isEs ? 'Calificación perfecta de clientes' : 'Across all verified Miami charters'}</p>
          </div>
        </div>
        <div class="flex flex-wrap gap-2.5 pt-2">
          <a href="${GOOGLE_REVIEW_URL}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#D8A96B] hover:bg-[#F3D9AD] text-[#140F0C] text-xs font-semibold transition-colors">
            <span>${isEs ? 'Ver One Marine Miami en Google' : 'See One Marine Miami on Google'}</span>
            <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
          </a>
          <a href="./review.html?lang=${state.lang}" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#D8A96B]/40 text-[#140F0C] hover:border-[#F3D9AD] hover:text-[#9A7434] text-xs font-medium transition-colors">
            <i data-lucide="message-square-plus" class="w-3.5 h-3.5"></i>
            <span>${isEs ? 'Dejar Reseña' : 'Leave a Review'}</span>
          </a>
        </div>
      </div>

      <div class="lg:col-span-8 lg:border-l lg:border-[#D8A96B]/20 lg:pl-10 space-y-4">
        <div class="flex items-center justify-between gap-2 text-xs text-[#9A7434] uppercase tracking-[0.2em] font-semibold">
          <span>${fCopy.occasion}</span>
          <span class="text-[#140F0C]/60 font-normal tracking-normal">${fCopy.date}</span>
        </div>
        <blockquote class="font-luxury text-2xl sm:text-3xl text-[#140F0C] italic leading-relaxed">
          “${fCopy.quote}”
        </blockquote>
        <div class="flex items-center gap-3 text-sm text-[#140F0C]/65">
          ${renderAuthorMonogram(featured.author)}
          <div>
            — <strong class="text-[#140F0C] font-medium">${escapeHtml(featured.author)}</strong> ·
            <span class="text-[#140F0C]/60">${isEs ? 'Cliente Verificada de Google' : 'Verified Google Client'}</span>
          </div>
        </div>
      </div>
    </div>
  `;

  gridEl.innerHTML = OCCASION_HIGHLIGHTS.map((h) => {
    const copy = isEs ? h.es : h.en;
    return `
      <article class="group bg-white border border-[#D8A96B]/20 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#D8A96B]/50 transition-colors">
        <div>
          <div class="relative h-32 sm:h-36 overflow-hidden bg-[#FAF6EE]">
            <img data-src="${escapeHtml(heroSrc(h.img || '/media/hero/hero-poster.jpg'))}" loading="lazy" decoding="async" alt="${escapeHtml(copy.occasion)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
            <div class="occasion-photo-fade"></div>
            <span class="occasion-icon-chip absolute top-3 left-3 w-9 h-9 rounded-lg flex items-center justify-center">
              <i data-lucide="${escapeHtml(h.icon)}" class="w-[18px] h-[18px]"></i>
            </span>
          </div>
          <div class="p-5 pb-3 space-y-2">
            <div class="text-[11px] uppercase tracking-[0.2em] text-[#9A7434] font-semibold">${copy.occasion}</div>
            <p class="text-sm text-[#140F0C]/65 leading-relaxed">${copy.summary}</p>
          </div>
        </div>
        <div class="px-5 pb-5 pt-3 border-t border-[#D8A96B]/15 flex items-center justify-between gap-2 text-xs text-[#140F0C]/60">
          <span>${copy.meta}</span>
          <a href="./${escapeHtml(h.href)}?lang=${state.lang}" class="inline-flex items-center gap-1 text-[#9A7434] hover:text-[#140F0C] font-semibold transition-colors whitespace-nowrap">
            <span>${copy.cta}</span>
            <i data-lucide="arrow-up-right" class="w-3.5 h-3.5"></i>
          </a>
        </div>
      </article>
    `;
  }).join('');

  gateImages(gridEl);
  refreshIcons();
}
