import './styles/main.css';
import { createIcons, icons } from 'lucide';
import { GOOGLE_REVIEW_URL, REVIEW_PROMPTS } from './data/reviews.js';
import { postNetlifyForm } from './components/charterBuilder.js';
import { installGlobalClickTracking, trackCrmEvent, submitCrmFeedback } from './lib/crmClient.js';

function initGuestReviewPage() {
  const params = new URLSearchParams(window.location.search);
  const guest = (params.get('guest') || '').trim();
  const yacht = (params.get('yacht') || '').trim();
  const occasion = (params.get('occasion') || '').trim();
  let lang = params.get('lang') === 'es' ? 'es' : 'en';
  let selectedRating = 0;
  let feedbackSent = false;

  const app = document.getElementById('review-app');
  if (!app) return;

  const render = () => {
    const isEs = lang === 'es';
    document.documentElement.lang = lang;

    const greeting = guest
      ? isEs
        ? `¡Gracias por navegar con nosotros, <span class="italic text-[#F3D9AD]">${guest}</span>!`
        : `Thank you for sailing with us, <span class="italic text-[#F3D9AD]">${guest}</span>!`
      : isEs
        ? '¿Cómo estuvo tu experiencia <span class="italic text-[#F3D9AD]">con One Marine?</span>'
        : 'How was your charter <span class="italic text-[#F3D9AD]">with One Marine?</span>';

    const prompts = isEs ? REVIEW_PROMPTS.es : REVIEW_PROMPTS.en;
    const escalationText = isEs
      ? `Hola Julio, tuve una experiencia de ${selectedRating}★${yacht ? ` en ${yacht}` : ''} y me gustaría compartir comentarios directos.`
      : `Hi Julio, I rated our charter ${selectedRating}★${yacht ? ` aboard ${yacht}` : ''} and would like to share direct feedback.`;

    app.innerHTML = `
      <div class="min-h-[100svh] bg-[#140F0C] flex flex-col justify-between px-4 py-6 sm:py-10">
        <header class="max-w-3xl w-full mx-auto flex items-center justify-between gap-4">
          <a href="./index.html?lang=${lang}" class="inline-flex items-center gap-2.5" aria-label="One Marine Miami">
            <img src="/media/brand/OneMarineLogo.png" alt="One Marine Miami" class="h-9 w-auto object-contain brightness-0 invert" />
            <span class="font-display text-xs font-semibold tracking-[0.22em] text-[#FAF3E8]">ONE MARINE</span>
          </a>
          <div class="flex items-center gap-2.5">
            <button id="rv-lang-btn" type="button" class="px-3 py-1.5 rounded-full text-xs font-semibold border border-[#D8A96B]/30 bg-[#241B15] text-[#FAF3E8]">
              ${isEs ? '<span class="text-[#BFA992]">EN</span> | ES' : 'EN | <span class="text-[#BFA992]">ES</span>'}
            </button>
            <a href="./index.html?lang=${lang}" class="text-xs text-[#BFA992] hover:text-[#F3D9AD]">${isEs ? 'Ver Flota' : 'Main Site'} →</a>
          </div>
        </header>

        <main class="max-w-2xl w-full mx-auto my-8">
          <div class="bg-[#1C1510] border border-[#D8A96B]/30 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-6 text-center">
            <div class="space-y-2">
              <div class="text-[11px] uppercase tracking-[0.26em] text-[#D8A96B] font-semibold">
                ${isEs ? 'Encuesta Post-Chárter · Miami' : 'Post-Charter Feedback · Miami'}
              </div>
              <h1 class="font-luxury text-4xl sm:text-5xl text-[#FAF3E8] leading-[1.08]">${greeting}</h1>
              ${
                yacht || occasion
                  ? `<div class="pt-1 flex flex-wrap justify-center gap-2 text-xs">
                      ${yacht ? `<span class="px-3 py-1 rounded-full bg-[#241B15] border border-[#D8A96B]/30 text-[#F3D9AD]">${yacht}</span>` : ''}
                      ${occasion ? `<span class="px-3 py-1 rounded-full bg-[#241B15] border border-[#D8A96B]/20 text-[#DDD0BE]">${occasion}</span>` : ''}
                    </div>`
                  : ''
              }
            </div>

            <!-- Interactive 1-5 Star Gate -->
            <div class="py-2">
              <p class="text-xs text-[#BFA992] mb-3">${isEs ? 'Toca las estrellas para calificar tu día en Biscayne Bay' : 'Tap a star rating for your day on Biscayne Bay'}</p>
              <div class="inline-flex items-center gap-2 sm:gap-3 bg-[#241B15] border border-[#D8A96B]/25 rounded-full px-5 py-3">
                ${[1, 2, 3, 4, 5]
                  .map(
                    (star) => `
                    <button type="button" data-star="${star}" class="rv-star-btn p-1 transition-transform hover:scale-110" aria-label="${star} stars">
                      <i data-lucide="star" class="w-7 h-7 sm:w-8 sm:h-8 ${star <= selectedRating ? 'fill-[#D8A96B] text-[#D8A96B]' : 'text-[#9C8772]'}"></i>
                    </button>`
                  )
                  .join('')}
              </div>
            </div>

            ${
              selectedRating >= 4
                ? `
                <div class="bg-[#241B15] border border-[#D8A96B]/40 rounded-2xl p-6 text-left space-y-4">
                  <div class="flex items-center gap-2 text-[#F3D9AD] font-semibold text-sm">
                    <i data-lucide="sparkles" class="w-4 h-4 text-[#D8A96B]"></i>
                    <span>${isEs ? '¡Nos alegra muchísimo que lo hayan disfrutado!' : 'Thrilled you loved sailing with Julio & our crew!'}</span>
                  </div>
                  <p class="text-xs sm:text-sm text-[#DDD0BE] leading-relaxed">
                    ${isEs ? 'Las reseñas de 5★ en Google nos ayudan enormemente a seguir ofreciendo la mejor experiencia en Miami. Toma menos de 30 segundos:' : 'Your 5★ Google review helps fellow guests discover One Marine Miami. Takes under 30 seconds:'}
                  </p>

                  <a href="${GOOGLE_REVIEW_URL}" target="_blank" rel="noopener noreferrer" class="w-full py-3.5 px-6 rounded-full bg-[#D8A96B] hover:bg-[#F3D9AD] text-[#140F0C] font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-lg">
                    <span>${isEs ? 'Publicar Tu Reseña 5★ en Google' : 'Post Your 5★ Review on Google'}</span>
                    <i data-lucide="external-link" class="w-4 h-4"></i>
                  </a>

                  <div class="pt-3 border-t border-[#D8A96B]/15 space-y-2">
                    <div class="text-[11px] uppercase tracking-[0.18em] text-[#BFA992]">${isEs ? 'Ideas rápidas (toca para copiar al portapapeles):' : 'Optional quick ideas (tap to copy phrase):'}</div>
                    <div class="flex flex-wrap gap-2">
                      ${prompts
                        .map(
                          (phrase) => `
                          <button type="button" data-copy-phrase="${phrase}" class="rv-phrase-btn px-3 py-1.5 rounded-full bg-[#1C1510] border border-[#D8A96B]/25 text-[11px] text-[#FAF3E8] hover:border-[#D8A96B] transition-colors">
                            + ${phrase}
                          </button>`
                        )
                        .join('')}
                    </div>
                    <p id="rv-copy-toast" class="text-[11px] text-[#F3D9AD] h-4"></p>
                  </div>
                </div>
                `
                : selectedRating >= 1 && selectedRating <= 3
                  ? feedbackSent
                    ? `
                    <div class="bg-[#241B15] border border-[#D8A96B]/40 rounded-2xl p-6 space-y-3 text-center">
                      <div class="text-sm font-semibold text-[#F3D9AD]">${isEs ? '¡Gracias por tu sinceridad!' : 'Thank you for sharing directly with us.'}</div>
                      <p class="text-xs text-[#DDD0BE]">${isEs ? 'Julio recibió tus comentarios para mejorar de inmediato y hacer seguimiento contigo.' : 'Julio and management have logged your feedback for immediate review and follow-up.'}</p>
                    </div>
                    `
                    : `
                    <div class="bg-[#241B15] border border-[#D8A96B]/30 rounded-2xl p-6 text-left space-y-4">
                      <div>
                        <div class="text-sm font-semibold text-[#F3D9AD]">${isEs ? 'Cuéntanos directamente qué podemos mejorar' : 'Tell Management Directly How We Can Make It Right'}</div>
                        <p class="text-xs text-[#BFA992] mt-1">${isEs ? 'Tus comentarios llegan en privado directo a Julio y gerencia.' : 'This goes privately straight to Julio & vessel management.'}</p>
                      </div>
                      <form id="rv-private-form" class="space-y-3">
                        <input type="hidden" name="rating" value="${selectedRating}" />
                        <input type="hidden" name="guest" value="${guest}" />
                        <input type="hidden" name="yacht" value="${yacht}" />
                        <input type="hidden" name="occasion" value="${occasion}" />
                        <input type="hidden" name="language" value="${lang}" />
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input type="email" name="email" placeholder="${isEs ? 'Tu Correo (opcional)' : 'Email (optional)'}" class="bg-[#140F0C] border border-[#D8A96B]/25 rounded-xl px-3 py-2 text-xs text-[#FAF3E8]" />
                          <input type="tel" name="phone" placeholder="${isEs ? 'Tu Teléfono (opcional)' : 'Phone (optional)'}" class="bg-[#140F0C] border border-[#D8A96B]/25 rounded-xl px-3 py-2 text-xs text-[#FAF3E8]" />
                        </div>
                        <textarea name="message" rows="3" required placeholder="${isEs ? '¿Qué detalles podemos mejorar en tu próxima experiencia?' : 'Share what fell short so we can address it immediately...'}" class="w-full bg-[#140F0C] border border-[#D8A96B]/25 rounded-xl px-3 py-2 text-xs text-[#FAF3E8]"></textarea>
                        <div class="flex flex-wrap gap-2.5">
                          <button type="submit" class="px-5 py-2.5 rounded-full bg-[#D8A96B] text-[#140F0C] text-xs font-semibold">${isEs ? 'Enviar a Gerencia' : 'Send Private Feedback'}</button>
                          <a href="https://wa.me/16454005499?text=${encodeURIComponent(escalationText)}" target="_blank" rel="noopener noreferrer" class="px-4 py-2.5 rounded-full border border-[#D8A96B]/35 text-xs text-[#FAF3E8]">WhatsApp Julio</a>
                        </div>
                      </form>
                    </div>
                    `
                  : ''
            }
          </div>
        </main>

        <footer class="max-w-3xl w-full mx-auto text-center text-[11px] text-[#9C8772]">
          One Marine Miami · 645-400-5499 · Miami Beach · Regal · Sea Isle
        </footer>
      </div>
    `;

    document.getElementById('rv-lang-btn')?.addEventListener('click', () => {
      lang = lang === 'en' ? 'es' : 'en';
      render();
    });

    document.querySelectorAll('.rv-star-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedRating = Number(btn.dataset.star);
        trackCrmEvent('review_star_selected', {
          page: 'review',
          vessel: yacht,
          label: `${selectedRating} stars`,
          language: lang,
        });
        feedbackSent = false;
        render();
      });
    });

    document.querySelectorAll('.rv-phrase-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const phrase = btn.dataset.copyPhrase || '';
        try {
          await navigator.clipboard.writeText(phrase);
        } catch {
          // Ignore clipboard unavailable in restricted browser context
        }
        const toastEl = document.getElementById('rv-copy-toast');
        if (toastEl) toastEl.textContent = isEs ? `Copiado: "${phrase}"` : `Copied: "${phrase}"`;
      });
    });

    document.getElementById('rv-private-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const data = Object.fromEntries(fd.entries());
      await postNetlifyForm('post-charter-feedback', data);
      await submitCrmFeedback(data);
      feedbackSent = true;
      render();
    });

    createIcons({ icons });
  };

  render();
  installGlobalClickTracking('review');
}

window.addEventListener('DOMContentLoaded', initGuestReviewPage);
