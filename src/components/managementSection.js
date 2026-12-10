import { MANAGEMENT_PILLARS, MANAGEMENT_TIERS } from '../data/catalog.js';

export function renderManagementSection({ state, onSelectPillar, onOpenMgmtWithTier, refreshIcons }) {
  const isEs = state.lang === 'es';
  const tiersGrid = document.getElementById('mgmt-tiers-grid');

  tiersGrid.innerHTML = MANAGEMENT_TIERS.map((tier) => {
    const title = isEs ? tier.nameEs : tier.name;
    const badge = isEs ? tier.badgeEs : tier.badge;
    const summary = isEs ? tier.summaryEs : tier.summary;
    const features = isEs && tier.featuresEs ? tier.featuresEs : tier.features;
    const btnText = isEs ? `Solicitar Plan ${tier.name}` : `Select ${tier.name} Program`;
    return `
      <div class="rounded-2xl p-6 flex flex-col justify-between ${
        tier.featured ? 'bg-[#2C211A] border border-[#D8A96B]/60 shadow-2xl' : 'bg-[#241B15] border border-white/12'
      }">
        <div>
          <div class="flex items-center justify-between gap-2 mb-3">
            <h3 class="font-luxury text-2xl sm:text-3xl font-medium text-[#FAF3E8]">${title}</h3>
            <span class="px-2.5 py-1 rounded-full text-[11px] font-semibold ${
              tier.featured ? 'bg-[#D8A96B] text-[#140F0C]' : 'bg-white/10 text-[#F3D9AD]'
            }">${badge}</span>
          </div>
          <p class="text-xs text-white/70 leading-relaxed mb-4">${summary}</p>
          <ul class="space-y-2.5 text-xs text-white/85">
            ${features
              .map(
                (f) => `
              <li class="flex items-start gap-2">
                <i data-lucide="check" class="w-4 h-4 text-[#D8A96B] shrink-0 mt-0.5"></i>
                <span>${f}</span>
              </li>
            `
              )
              .join('')}
          </ul>
        </div>
        <button type="button" data-tier="${tier.id}" class="select-mgmt-tier-btn mt-6 w-full py-2.5 rounded-full text-xs font-semibold transition-colors ${
          tier.featured
            ? 'bg-[#D8A96B] text-[#140F0C] hover:bg-[#F3D9AD]'
            : 'bg-white/10 text-[#FAF3E8] hover:bg-[#D8A96B] hover:text-[#140F0C]'
        }">
          ${btnText}
        </button>
      </div>
    `;
  }).join('');

  tiersGrid.querySelectorAll('.select-mgmt-tier-btn').forEach((btn) => {
    btn.addEventListener('click', () => onOpenMgmtWithTier(btn.dataset.tier));
  });

  const tabs = document.getElementById('mgmt-tabs');
  tabs.innerHTML = '';
  MANAGEMENT_PILLARS.forEach((p) => {
    const active = p.id === state.activeMgmtId;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
      active ? 'bg-[#2C211A] border-[#D8A96B]/60' : 'bg-[#241B15] border-white/12 hover:border-[#D8A96B]/35'
    }`;
    btn.innerHTML = `
      <div class="flex items-center gap-3">
        <div class="w-9 h-9 rounded-xl ${
          active ? 'bg-[#D8A96B] text-[#140F0C]' : 'bg-white/10 text-[#F3D9AD]'
        } flex items-center justify-center shrink-0">
          <i data-lucide="${p.icon}" class="w-4 h-4"></i>
        </div>
        <div>
          <div class="font-semibold text-sm text-[#FAF3E8]">${isEs ? p.titleEs : p.title}</div>
          <div class="text-xs text-white/55 line-clamp-1">${isEs ? p.subEs : p.sub}</div>
        </div>
      </div>
      <i data-lucide="chevron-right" class="w-4 h-4 ${active ? 'text-[#F3D9AD]' : 'text-white/40'} shrink-0"></i>
    `;
    btn.addEventListener('click', () => onSelectPillar(p.id));
    tabs.appendChild(btn);
  });

  const current = MANAGEMENT_PILLARS.find((p) => p.id === state.activeMgmtId) || MANAGEMENT_PILLARS[0];
  const currentItems = isEs && current.itemsEs ? current.itemsEs : current.items;
  document.getElementById('mgmt-detail-title').textContent = isEs ? current.titleEs : current.title;
  document.getElementById('mgmt-detail-sub').textContent = isEs ? current.subEs : current.sub;
  document.getElementById('mgmt-icon-wrap').innerHTML = `<i data-lucide="${current.icon}" class="w-5 h-5"></i>`;
  document.getElementById('mgmt-detail-list').innerHTML = currentItems
    .map(
      (item) => `
      <li class="flex items-start gap-2.5 text-sm text-white/85">
        <i data-lucide="check" class="w-4 h-4 text-[#D8A96B] shrink-0 mt-0.5"></i>
        <span>${item}</span>
      </li>
    `
    )
    .join('');

  refreshIcons();
}
