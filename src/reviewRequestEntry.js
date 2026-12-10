import './styles/main.css';
import { createIcons, icons } from 'lucide';
import { FLEET } from './data/catalog.js';
import { buildGuestReviewUrl, buildReviewRequestMessage } from './data/reviews.js';

const STORAGE_KEY = 'omm_review_requests_v1';

const OCCASIONS = [
  { en: 'Birthday Charter', es: 'Cumpleaños' },
  { en: 'Bachelorette Celebration', es: 'Despedida de Soltera' },
  { en: 'Sandbar Trip', es: 'Paseo al Sandbar' },
  { en: 'Corporate Event', es: 'Evento Corporativo' },
  { en: 'Sunset Proposal', es: 'Propuesta de Matrimonio' },
  { en: 'Private Miami Charter', es: 'Chárter Privado en Miami' },
];

function detectBasePath() {
  const path = window.location.pathname || '/';
  const cleaned = path.replace(/\/review-request\.html.*$/, '/');
  return cleaned.endsWith('/') ? cleaned : `${cleaned}/`;
}

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveHistory(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 20)));
  } catch {
    // Ignore storage quota restrictions
  }
}

function initReviewRequestTool() {
  const app = document.getElementById('review-request-app');
  if (!app) return;

  const params = new URLSearchParams(window.location.search);
  let guest = (params.get('guest') || '').trim();
  let phone = (params.get('phone') || '').trim();
  let email = (params.get('email') || '').trim();
  let yacht = (params.get('yacht') || '').trim() || FLEET[6]?.name || FLEET[0].name;
  let lang = params.get('lang') === 'es' ? 'es' : 'en';
  const paramOccasion = (params.get('occasion') || '').trim();
  let occasion = paramOccasion || (lang === 'es' ? OCCASIONS[0].es : OCCASIONS[0].en);
  let statusMsg = '';
  let history = loadHistory();

  const currentOutputs = () => {
    const reviewUrl = buildGuestReviewUrl({
      origin: window.location.origin,
      basePath: detectBasePath(),
      guest,
      yacht,
      occasion,
      lang,
    });
    const message = buildReviewRequestMessage({ guest, yacht, occasion, lang, reviewUrl });
    return { reviewUrl, message };
  };

  const logAction = (channel) => {
    history = [
      {
        at: new Date().toLocaleString(),
        guest: guest || 'Charter Guest',
        yacht,
        lang: lang.toUpperCase(),
        channel,
      },
      ...history,
    ].slice(0, 15);
    saveHistory(history);
    renderHistory();
  };

  const renderHistory = () => {
    const box = document.getElementById('rr-history');
    if (!box) return;
    if (!history.length) {
      box.innerHTML = `<p class="text-xs text-[#9C8772] italic">${lang === 'es' ? 'Aún no hay solicitudes registradas en este dispositivo.' : 'No review requests logged on this device yet.'}</p>`;
      return;
    }
    box.innerHTML = history
      .map(
        (item) => `
        <div class="flex items-center justify-between gap-2 py-2.5 border-b border-[#D8A96B]/15 text-xs">
          <div>
            <strong class="text-[#FAF3E8]">${item.guest}</strong>
            <span class="text-[#BFA992]">· ${item.yacht} (${item.lang})</span>
          </div>
          <div class="text-right text-[11px] text-[#9C8772]">${item.channel} · ${item.at}</div>
        </div>`
      )
      .join('');
  };

  const syncLivePreview = () => {
    const { reviewUrl, message } = currentOutputs();
    const urlInput = document.getElementById('rr-url');
    const msgArea = document.getElementById('rr-message');
    const previewLink = document.getElementById('rr-preview-link');
    const waLink = document.getElementById('rr-wa-link');
    const smsLink = document.getElementById('rr-sms-link');
    const mailLink = document.getElementById('rr-mail-link');

    if (urlInput) urlInput.value = reviewUrl;
    if (msgArea) msgArea.value = message;
    if (previewLink) previewLink.href = reviewUrl;

    const cleanDigits = (phone || '').replace(/\D/g, '');
    if (waLink) {
      waLink.href = cleanDigits
        ? `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`
        : `https://wa.me/?text=${encodeURIComponent(message)}`;
    }
    if (smsLink) {
      smsLink.href = `sms:${cleanDigits || ''}?&body=${encodeURIComponent(message)}`;
    }
    if (mailLink) {
      const subject = lang === 'es' ? 'Gracias por navegar con One Marine Miami ★' : 'Thank you for chartering with One Marine Miami ★';
      mailLink.href = `mailto:${encodeURIComponent(email || '')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    }
  };

  const render = () => {
    const isEs = lang === 'es';
    const { reviewUrl, message } = currentOutputs();

    app.innerHTML = `
      <div class="min-h-[100svh] bg-[#140F0C] px-4 py-8">
        <div class="max-w-4xl mx-auto space-y-6">
          <header class="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#D8A96B]/20">
            <div class="flex items-center gap-3">
              <img src="/media/brand/OneMarineLogo.png" alt="One Marine Miami" class="h-9 w-auto object-contain brightness-0 invert" />
              <div>
                <div class="text-[10px] uppercase tracking-[0.24em] text-[#D8A96B] font-semibold">${isEs ? 'Herramienta Interna · Tripulación y Concierge' : 'Crew & Concierge Tool · Post-Charter'}</div>
                <h1 class="font-luxury text-2xl sm:text-3xl text-[#FAF3E8]">${isEs ? 'Generador de Solicitud de Reseñas' : 'Review Request Generator'}</h1>
              </div>
            </div>
            <div class="flex items-center gap-2.5 text-xs">
              <a href="./index.html" class="px-3.5 py-2 rounded-full border border-[#D8A96B]/30 text-[#DDD0BE] hover:text-[#FAF3E8]">← ${isEs ? 'Inicio' : 'Main Site'}</a>
              <button id="rr-ui-lang" type="button" class="px-3.5 py-2 rounded-full bg-[#241B15] border border-[#D8A96B]/30 font-semibold text-[#FAF3E8]">
                ${isEs ? 'Idioma: ES' : 'Language: EN'}
              </button>
            </div>
          </header>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <!-- Left Form -->
            <div class="lg:col-span-5 bg-[#1C1510] border border-[#D8A96B]/25 rounded-3xl p-6 space-y-4">
              <div>
                <label class="block text-[11px] uppercase tracking-wider text-[#BFA992] mb-1">${isEs ? 'Nombre del Cliente' : 'Guest Name'}</label>
                <input id="rr-guest" type="text" value="${guest}" placeholder="${isEs ? 'Ej. Natalia Guzman' : 'e.g. Natalia Guzman'}" class="w-full bg-[#140F0C] border border-[#D8A96B]/25 rounded-xl px-3.5 py-2.5 text-xs text-[#FAF3E8] placeholder-[#9C8772] focus:outline-none focus:border-[#D8A96B]" />
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                <div>
                  <label class="block text-[11px] uppercase tracking-wider text-[#BFA992] mb-1">${isEs ? 'Teléfono / WhatsApp (con código)' : 'Guest Phone / WhatsApp'}</label>
                  <input id="rr-phone" type="tel" value="${phone}" placeholder="+1 305 555 0199" class="w-full bg-[#140F0C] border border-[#D8A96B]/25 rounded-xl px-3.5 py-2.5 text-xs text-[#FAF3E8] placeholder-[#9C8772] focus:outline-none focus:border-[#D8A96B]" />
                </div>
                <div>
                  <label class="block text-[11px] uppercase tracking-wider text-[#BFA992] mb-1">${isEs ? 'Correo (opcional)' : 'Guest Email (optional)'}</label>
                  <input id="rr-email" type="email" value="${email}" placeholder="guest@email.com" class="w-full bg-[#140F0C] border border-[#D8A96B]/25 rounded-xl px-3.5 py-2.5 text-xs text-[#FAF3E8] placeholder-[#9C8772] focus:outline-none focus:border-[#D8A96B]" />
                </div>
              </div>
              <div>
                <label class="block text-[11px] uppercase tracking-wider text-[#BFA992] mb-1">${isEs ? 'Yate del Chárter' : 'Charter Yacht'}</label>
                <select id="rr-yacht" class="w-full bg-[#140F0C] border border-[#D8A96B]/25 rounded-xl px-3.5 py-2.5 text-xs text-[#FAF3E8] focus:outline-none focus:border-[#D8A96B]">
                  ${FLEET.map((v) => `<option value="${v.name}" ${v.name === yacht ? 'selected' : ''}>${v.name}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="block text-[11px] uppercase tracking-wider text-[#BFA992] mb-1">${isEs ? 'Ocasión' : 'Charter Occasion'}</label>
                <select id="rr-occasion" class="w-full bg-[#140F0C] border border-[#D8A96B]/25 rounded-xl px-3.5 py-2.5 text-xs text-[#FAF3E8] focus:outline-none focus:border-[#D8A96B]">
                  ${OCCASIONS.map((o) => {
                    const label = isEs ? o.es : o.en;
                    return `<option value="${label}" ${label === occasion ? 'selected' : ''}>${label}</option>`;
                  }).join('')}
                </select>
              </div>
            </div>

            <!-- Right Live Preview & Actions -->
            <div class="lg:col-span-7 bg-[#241B15] border border-[#D8A96B]/30 rounded-3xl p-6 space-y-4">
              <div>
                <label class="block text-[11px] uppercase tracking-wider text-[#D8A96B] font-semibold mb-1.5">${isEs ? 'Enlace Personalizado del Cliente (1 clic)' : 'Personalized Guest Review Gate URL'}</label>
                <div class="flex gap-2">
                  <input id="rr-url" type="text" readonly value="${reviewUrl}" class="flex-1 bg-[#140F0C] border border-[#D8A96B]/25 rounded-xl px-3 py-2 text-[11px] text-[#F3D9AD]" />
                  <button id="rr-copy-url" type="button" class="px-3.5 py-2 rounded-xl bg-[#1C1510] border border-[#D8A96B]/35 text-xs font-semibold text-[#FAF3E8] hover:border-[#D8A96B]">${isEs ? 'Copiar Link' : 'Copy Link'}</button>
                </div>
              </div>

              <div>
                <label class="block text-[11px] uppercase tracking-wider text-[#BFA992] mb-1.5">${isEs ? 'Mensaje Listo Para Enviar (editable)' : 'Ready-to-Send Follow-Up Message (editable)'}</label>
                <textarea id="rr-message" rows="6" class="w-full bg-[#140F0C] border border-[#D8A96B]/25 rounded-xl px-3.5 py-3 text-xs text-[#FAF3E8] leading-relaxed focus:outline-none focus:border-[#D8A96B]">${message}</textarea>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                <a id="rr-wa-link" href="#" target="_blank" rel="noopener noreferrer" class="py-3 px-4 rounded-xl bg-[#D8A96B] hover:bg-[#F3D9AD] text-[#140F0C] font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors">
                  <i data-lucide="message-circle" class="w-4 h-4"></i>
                  <span>WhatsApp</span>
                </a>
                <a id="rr-sms-link" href="#" class="py-3 px-4 rounded-xl bg-[#1C1510] border border-[#D8A96B]/35 text-[#FAF3E8] hover:border-[#D8A96B] font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors">
                  <i data-lucide="smartphone" class="w-4 h-4 text-[#D8A96B]"></i>
                  <span>SMS</span>
                </a>
                <a id="rr-mail-link" href="#" class="py-3 px-4 rounded-xl bg-[#1C1510] border border-[#D8A96B]/35 text-[#FAF3E8] hover:border-[#D8A96B] font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors">
                  <i data-lucide="mail" class="w-4 h-4 text-[#D8A96B]"></i>
                  <span>Email</span>
                </a>
                <button id="rr-copy-msg" type="button" class="py-2.5 px-4 rounded-xl bg-[#140F0C] border border-white/15 text-[#DDD0BE] hover:text-[#FAF3E8] text-xs font-medium flex items-center justify-center gap-1.5">
                  <i data-lucide="copy" class="w-3.5 h-3.5"></i>
                  <span>${isEs ? 'Copiar Mensaje' : 'Copy Message'}</span>
                </button>
                <a id="rr-preview-link" href="${reviewUrl}" target="_blank" rel="noopener noreferrer" class="col-span-1 sm:col-span-2 py-2.5 px-4 rounded-xl bg-[#140F0C] border border-[#D8A96B]/30 text-[#F3D9AD] hover:bg-[#1C1510] text-xs font-medium flex items-center justify-center gap-1.5">
                  <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
                  <span>${isEs ? 'Abrir Vista del Cliente →' : 'Preview Guest Page →'}</span>
                </a>
              </div>
              <p id="rr-status" class="text-[11px] text-[#F3D9AD] h-4">${statusMsg}</p>
            </div>
          </div>

          <!-- Sent Log -->
          <div class="bg-[#1C1510] border border-[#D8A96B]/20 rounded-3xl p-6">
            <div class="flex items-center justify-between gap-3 mb-3">
              <h2 class="text-xs uppercase tracking-[0.22em] text-[#D8A96B] font-semibold">${isEs ? 'Historial Reciente de Solicitudes' : 'Recent Review Requests Sent'}</h2>
              <button id="rr-clear-log" type="button" class="text-[11px] text-[#BFA992] hover:text-[#FAF3E8]">${isEs ? 'Limpiar Historial' : 'Clear Log'}</button>
            </div>
            <div id="rr-history"></div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('rr-ui-lang')?.addEventListener('click', () => {
      lang = lang === 'en' ? 'es' : 'en';
      const currentIdx = OCCASIONS.findIndex((o) => o.en === occasion || o.es === occasion);
      if (currentIdx >= 0) occasion = lang === 'es' ? OCCASIONS[currentIdx].es : OCCASIONS[currentIdx].en;
      render();
    });

    document.getElementById('rr-guest')?.addEventListener('input', (e) => {
      guest = e.target.value;
      syncLivePreview();
    });
    document.getElementById('rr-phone')?.addEventListener('input', (e) => {
      phone = e.target.value;
      syncLivePreview();
    });
    document.getElementById('rr-email')?.addEventListener('input', (e) => {
      email = e.target.value;
      syncLivePreview();
    });
    document.getElementById('rr-yacht')?.addEventListener('change', (e) => {
      yacht = e.target.value;
      syncLivePreview();
    });
    document.getElementById('rr-occasion')?.addEventListener('change', (e) => {
      occasion = e.target.value;
      syncLivePreview();
    });

    document.getElementById('rr-copy-url')?.addEventListener('click', async () => {
      const val = document.getElementById('rr-url')?.value || '';
      try { await navigator.clipboard.writeText(val); } catch {}
      statusMsg = isEs ? '¡Enlace copiado!' : 'Guest review link copied!';
      document.getElementById('rr-status').textContent = statusMsg;
      logAction('Copy Link');
    });

    document.getElementById('rr-copy-msg')?.addEventListener('click', async () => {
      const val = document.getElementById('rr-message')?.value || '';
      try { await navigator.clipboard.writeText(val); } catch {}
      statusMsg = isEs ? '¡Mensaje copiado al portapapeles!' : 'Follow-up message copied!';
      document.getElementById('rr-status').textContent = statusMsg;
      logAction('Copy Message');
    });

    document.getElementById('rr-wa-link')?.addEventListener('click', () => logAction('WhatsApp'));
    document.getElementById('rr-sms-link')?.addEventListener('click', () => logAction('SMS'));
    document.getElementById('rr-mail-link')?.addEventListener('click', () => logAction('Email'));

    document.getElementById('rr-clear-log')?.addEventListener('click', () => {
      history = [];
      saveHistory([]);
      renderHistory();
    });

    syncLivePreview();
    renderHistory();
    createIcons({ icons });
  };

  render();
}

window.addEventListener('DOMContentLoaded', initReviewRequestTool);
