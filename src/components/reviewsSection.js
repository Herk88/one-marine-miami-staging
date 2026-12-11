import { CREDENTIALS, REVIEWS, REVIEW_STATS, GOOGLE_REVIEW_URL } from '../data/reviews.js';

function renderStars(count = 5) {
  return Array.from({ length: count })
    .map(() => `<i data-lucide="star" class="w-3.5 h-3.5 fill-[#D8A96B] text-[#D8A96B]"></i>`)
    .join('');
}

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Author avatar: real photo with icon/text fallback if image fails to load
function renderAuthorAvatar(r) {
  const initials = r.author
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return `
    <div class="relative w-12 h-12 rounded-full bg-[#D8A96B]/15 border border-[#D8A96B]/30 shrink-0 overflow-hidden flex items-center justify-center flex-shrink-0">
      <img src="${r.image}" alt="${escapeHtml(r.author)}" class="w-full h-full object-cover"
           onerror="this.style.display='none'; this.parentElement.querySelector('.avatar-fallback').style.display='flex';" />
      <span class="avatar-fallback text-xs font-semibold text-[#F3D9AD]">${escapeHtml(initials)}</span>
    </div>
  `;
}

// Credential badge: real photo with Lucide icon fallback if image fails to load
function renderCredentialBadge(c) {
  return `
    <div class="relative w-10 h-10 rounded-xl bg-[#D8A96B]/15 border border-[#D8A96B]/30 shrink-0 overflow-hidden flex items-center justify-center">
      <img src="${c.image}" alt="${escapeHtml(c.icon)}" class="w-full h-full object-cover"
           onerror="this.style.display='none'; this.parentElement.querySelector('[data-lucide]').style.display='flex';" />
      <i data-lucide="${c.icon}" class="w-4 h-4 text-[#D8A96B]"></i>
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
      <div class="bg-[#241B15] border border-[#D8A96B]/20 rounded-2xl p-5 flex items-start gap-3.5">
        ${renderCredentialBadge(c)}
        <div>
          <div class="text-sm font-semibold text-[#FAF3E8]">${copy.title}</div>
          <div class="text-xs text-[#BFA992] mt-0.5 leading-snug">${copy.sub}</div>
        </div>
      </div>
    `;
  }).join('');

  const featured = REVIEWS.find((r) => r.featured) || REVIEWS[0];
  const fCopy = isEs ? featured.es : featured.en;

  featuredEl.innerHTML = `
    <div class="bg-[#241B15] border border-[#D8A96B]/30 rounded-3xl p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div class="lg:col-span-4 space-y-4">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D8A96B]/15 border border-[#D8A96B]/35 text-[11px] uppercase tracking-[0.2em] text-[#F3D9AD] font-semibold">
          ${REVIEW_STATS.source} Verified · ${REVIEW_STATS.count} Reviews
        </div>
        <div class="flex items-baseline gap-3">
          <span class="font-luxury text-6xl sm:text-7xl font-normal text-[#FAF3E8]">${REVIEW_STATS.rating}</span>
          <div class="space-y-1">
            <div class="flex items-center gap-1">${renderStars(5)}</div>
            <p class="text-xs text-[#BFA992]">${isEs ? 'Calificación perfecta de clientes' : 'Across all verified Miami charters'}</p>
          </div>
        </div>
        <div class="flex flex-wrap gap-2.5 pt-2">
          <a href="${GOOGLE_REVIEW_URL}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#D8A96B] hover:bg-[#F3D9AD] text-[#140F0C] text-xs font-semibold transition-colors">
            <span>${isEs ? 'Ver las 24 Reseñas en Google' : 'Read All 24 Reviews on Google'}</span>
            <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
          </a>
          <a href="./review.html?lang=${state.lang}" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#D8A96B]/40 text-[#FAF3E8] hover:border-[#F3D9AD] hover:text-[#F3D9AD] text-xs font-medium transition-colors">
            <i data-lucide="message-square-plus" class="w-3.5 h-3.5"></i>
            <span>${isEs ? 'Dejar Reseña' : 'Leave a Review'}</span>
          </a>
        </div>
      </div>

      <div class="lg:col-span-8 lg:border-l lg:border-[#D8A96B]/20 lg:pl-10 space-y-4">
        <div class="flex items-center justify-between gap-2 text-xs text-[#D8A96B] uppercase tracking-[0.2em] font-semibold">
          <span>${fCopy.occasion}</span>
          <span class="text-[#BFA992] font-normal tracking-normal">${fCopy.date}</span>
        </div>
        <blockquote class="font-luxury text-2xl sm:text-3xl text-[#FAF3E8] italic leading-relaxed">
          “${fCopy.quote}”
        </blockquote>
        <div class="flex items-center gap-3 text-sm text-[#DDD0BE]">
          ${renderAuthorAvatar(featured)}
          <div>
            — <strong class="text-[#FAF3E8] font-medium">${escapeHtml(featured.author)}</strong>
            <span class="text-[#BFA992]">${isEs ? 'Cliente Verificada de Google' : 'Verified Google Client'}</span>
          </div>
        </div>
      </div>
    </div>
  `;

  const others = REVIEWS.filter((r) => !r.featured);
  gridEl.innerHTML = others
    .map((r) => {
      const copy = isEs ? r.es : r.en;
      return `
        <article class="bg-[#1C1510] border border-[#D8A96B]/20 rounded-2xl p-6 flex flex-col justify-between gap-4 hover:border-[#D8A96B]/45 transition-colors">
          <div class="space-y-3">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1">${renderStars(r.rating)}</div>
              <span class="text-[11px] px-2.5 py-0.5 rounded-full bg-[#241B15] border border-[#D8A96B]/25 text-[#F3D9AD]">${r.vessel}</span>
            </div>
            <div class="text-[11px] uppercase tracking-[0.2em] text-[#D8A96B] font-semibold">${copy.occasion}</div>
            <p class="text-sm text-[#DDD0BE] leading-relaxed">“${copy.quote}”</p>
          </div>
          <div class="pt-3 border-t border-[#D8A96B]/15 flex items-center justify-between text-xs text-[#BFA992]">
            <div class="flex items-center gap-2">
              ${renderAuthorAvatar(r)}
              <strong class="text-[#FAF3E8] font-medium">${escapeHtml(r.author)}</strong>
            </div>
            <span>${copy.date}</span>
          </div>
        </article>
      `;
    })
    .join('');

  refreshIcons();
}
