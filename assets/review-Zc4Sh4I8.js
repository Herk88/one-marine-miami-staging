import"./main-BgRrJHGm.js";import{c as y,i as h}from"./lucide-CLinycet.js";import{G as D,d as g}from"./reviews-DW_Ek5o0.js";import{p as w}from"./charterBuilder-CysnW4pq.js";import{i as A,t as $,d as B}from"./crmClient-DOJG2150.js";import"./catalog-CYMiFCUS.js";function F(){const i=new URLSearchParams(window.location.search),l=(i.get("guest")||"").trim(),a=(i.get("yacht")||"").trim(),d=(i.get("occasion")||"").trim();let r=i.get("lang")==="es"?"es":"en",s=0,p=!1;const m=document.getElementById("review-app");if(!m)return;const c=()=>{var x,u;const e=r==="es";document.documentElement.lang=r;const b=l?e?`¡Gracias por navegar con nosotros, <span class="italic text-[#F3D9AD]">${l}</span>!`:`Thank you for sailing with us, <span class="italic text-[#F3D9AD]">${l}</span>!`:e?'¿Cómo estuvo tu experiencia <span class="italic text-[#F3D9AD]">con One Marine?</span>':'How was your charter <span class="italic text-[#F3D9AD]">with One Marine?</span>',v=e?g.es:g.en,f=e?`Hola Julio, tuve una experiencia de ${s}★${a?` en ${a}`:""} y me gustaría compartir comentarios directos.`:`Hi Julio, I rated our charter ${s}★${a?` aboard ${a}`:""} and would like to share direct feedback.`;m.innerHTML=`
      <div class="min-h-[100svh] bg-[#140F0C] flex flex-col justify-between px-4 py-6 sm:py-10">
        <header class="max-w-3xl w-full mx-auto flex items-center justify-between gap-4">
          <a href="./index.html?lang=${r}" class="inline-flex items-center gap-2.5" aria-label="One Marine Miami">
            <img src="/one-marine-miami-staging/media/brand/OneMarineLogo.png" alt="One Marine Miami" class="h-9 w-auto object-contain brightness-0 invert" />
            <span class="font-display text-xs font-semibold tracking-[0.22em] text-[#FAF3E8]">ONE MARINE</span>
          </a>
          <div class="flex items-center gap-2.5">
            <button id="rv-lang-btn" type="button" class="px-3 py-1.5 rounded-full text-xs font-semibold border border-[#D8A96B]/30 bg-[#241B15] text-[#FAF3E8]">
              ${e?'<span class="text-[#BFA992]">EN</span> | ES':'EN | <span class="text-[#BFA992]">ES</span>'}
            </button>
            <a href="./index.html?lang=${r}" class="text-xs text-[#BFA992] hover:text-[#F3D9AD]">${e?"Ver Flota":"Main Site"} →</a>
          </div>
        </header>

        <main class="max-w-2xl w-full mx-auto my-8">
          <div class="bg-[#1C1510] border border-[#D8A96B]/30 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-6 text-center">
            <div class="space-y-2">
              <div class="text-[11px] uppercase tracking-[0.26em] text-[#D8A96B] font-semibold">
                ${e?"Encuesta Post-Chárter · Miami":"Post-Charter Feedback · Miami"}
              </div>
              <h1 class="font-luxury text-4xl sm:text-5xl text-[#FAF3E8] leading-[1.08]">${b}</h1>
              ${a||d?`<div class="pt-1 flex flex-wrap justify-center gap-2 text-xs">
                      ${a?`<span class="px-3 py-1 rounded-full bg-[#241B15] border border-[#D8A96B]/30 text-[#F3D9AD]">${a}</span>`:""}
                      ${d?`<span class="px-3 py-1 rounded-full bg-[#241B15] border border-[#D8A96B]/20 text-[#DDD0BE]">${d}</span>`:""}
                    </div>`:""}
            </div>

            <!-- Interactive 1-5 Star Gate -->
            <div class="py-2">
              <p class="text-xs text-[#BFA992] mb-3">${e?"Toca las estrellas para calificar tu día en Biscayne Bay":"Tap a star rating for your day on Biscayne Bay"}</p>
              <div class="inline-flex items-center gap-2 sm:gap-3 bg-[#241B15] border border-[#D8A96B]/25 rounded-full px-5 py-3">
                ${[1,2,3,4,5].map(t=>`
                    <button type="button" data-star="${t}" class="rv-star-btn p-1 transition-transform hover:scale-110" aria-label="${t} stars">
                      <i data-lucide="star" class="w-7 h-7 sm:w-8 sm:h-8 ${t<=s?"fill-[#D8A96B] text-[#D8A96B]":"text-[#9C8772]"}"></i>
                    </button>`).join("")}
              </div>
            </div>

            ${s>=4?`
                <div class="bg-[#241B15] border border-[#D8A96B]/40 rounded-2xl p-6 text-left space-y-4">
                  <div class="flex items-center gap-2 text-[#F3D9AD] font-semibold text-sm">
                    <i data-lucide="sparkles" class="w-4 h-4 text-[#D8A96B]"></i>
                    <span>${e?"¡Nos alegra muchísimo que lo hayan disfrutado!":"Thrilled you loved sailing with Julio & our crew!"}</span>
                  </div>
                  <p class="text-xs sm:text-sm text-[#DDD0BE] leading-relaxed">
                    ${e?"Las reseñas de 5★ en Google nos ayudan enormemente a seguir ofreciendo la mejor experiencia en Miami. Toma menos de 30 segundos:":"Your 5★ Google review helps fellow guests discover One Marine Miami. Takes under 30 seconds:"}
                  </p>

                  <a href="${D}" target="_blank" rel="noopener noreferrer" class="w-full py-3.5 px-6 rounded-full bg-[#D8A96B] hover:bg-[#F3D9AD] text-[#140F0C] font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-lg">
                    <span>${e?"Publicar Tu Reseña 5★ en Google":"Post Your 5★ Review on Google"}</span>
                    <i data-lucide="external-link" class="w-4 h-4"></i>
                  </a>

                  <div class="pt-3 border-t border-[#D8A96B]/15 space-y-2">
                    <div class="text-[11px] uppercase tracking-[0.18em] text-[#BFA992]">${e?"Ideas rápidas (toca para copiar al portapapeles):":"Optional quick ideas (tap to copy phrase):"}</div>
                    <div class="flex flex-wrap gap-2">
                      ${v.map(t=>`
                          <button type="button" data-copy-phrase="${t}" class="rv-phrase-btn px-3 py-1.5 rounded-full bg-[#1C1510] border border-[#D8A96B]/25 text-[11px] text-[#FAF3E8] hover:border-[#D8A96B] transition-colors">
                            + ${t}
                          </button>`).join("")}
                    </div>
                    <p id="rv-copy-toast" class="text-[11px] text-[#F3D9AD] h-4"></p>
                  </div>
                </div>
                `:s>=1&&s<=3?p?`
                    <div class="bg-[#241B15] border border-[#D8A96B]/40 rounded-2xl p-6 space-y-3 text-center">
                      <div class="text-sm font-semibold text-[#F3D9AD]">${e?"¡Gracias por tu sinceridad!":"Thank you for sharing directly with us."}</div>
                      <p class="text-xs text-[#DDD0BE]">${e?"Julio recibió tus comentarios para mejorar de inmediato y hacer seguimiento contigo.":"Julio and management have logged your feedback for immediate review and follow-up."}</p>
                    </div>
                    `:`
                    <div class="bg-[#241B15] border border-[#D8A96B]/30 rounded-2xl p-6 text-left space-y-4">
                      <div>
                        <div class="text-sm font-semibold text-[#F3D9AD]">${e?"Cuéntanos directamente qué podemos mejorar":"Tell Management Directly How We Can Make It Right"}</div>
                        <p class="text-xs text-[#BFA992] mt-1">${e?"Tus comentarios llegan en privado directo a Julio y gerencia.":"This goes privately straight to Julio & vessel management."}</p>
                      </div>
                      <form id="rv-private-form" class="space-y-3">
                        <input type="hidden" name="rating" value="${s}" />
                        <input type="hidden" name="guest" value="${l}" />
                        <input type="hidden" name="yacht" value="${a}" />
                        <input type="hidden" name="occasion" value="${d}" />
                        <input type="hidden" name="language" value="${r}" />
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input type="email" name="email" placeholder="${e?"Tu Correo (opcional)":"Email (optional)"}" class="bg-[#140F0C] border border-[#D8A96B]/25 rounded-xl px-3 py-2 text-xs text-[#FAF3E8]" />
                          <input type="tel" name="phone" placeholder="${e?"Tu Teléfono (opcional)":"Phone (optional)"}" class="bg-[#140F0C] border border-[#D8A96B]/25 rounded-xl px-3 py-2 text-xs text-[#FAF3E8]" />
                        </div>
                        <textarea name="message" rows="3" required placeholder="${e?"¿Qué detalles podemos mejorar en tu próxima experiencia?":"Share what fell short so we can address it immediately..."}" class="w-full bg-[#140F0C] border border-[#D8A96B]/25 rounded-xl px-3 py-2 text-xs text-[#FAF3E8]"></textarea>
                        <div class="flex flex-wrap gap-2.5">
                          <button type="submit" class="px-5 py-2.5 rounded-full bg-[#D8A96B] text-[#140F0C] text-xs font-semibold">${e?"Enviar a Gerencia":"Send Private Feedback"}</button>
                          <a href="https://wa.me/16454005499?text=${encodeURIComponent(f)}" target="_blank" rel="noopener noreferrer" class="px-4 py-2.5 rounded-full border border-[#D8A96B]/35 text-xs text-[#FAF3E8]">WhatsApp Julio</a>
                        </div>
                      </form>
                    </div>
                    `:""}
          </div>
        </main>

        <footer class="max-w-3xl w-full mx-auto text-center text-[11px] text-[#9C8772]">
          One Marine Miami · 645-400-5499 · Miami Beach · Regal · Sea Isle
        </footer>
      </div>
    `,(x=document.getElementById("rv-lang-btn"))==null||x.addEventListener("click",()=>{r=r==="en"?"es":"en",c()}),document.querySelectorAll(".rv-star-btn").forEach(t=>{t.addEventListener("click",()=>{s=Number(t.dataset.star),$("review_star_selected",{page:"review",vessel:a,label:`${s} stars`,language:r}),p=!1,c()})}),document.querySelectorAll(".rv-phrase-btn").forEach(t=>{t.addEventListener("click",async()=>{const n=t.dataset.copyPhrase||"";try{await navigator.clipboard.writeText(n)}catch{}const o=document.getElementById("rv-copy-toast");o&&(o.textContent=e?`Copiado: "${n}"`:`Copied: "${n}"`)})}),(u=document.getElementById("rv-private-form"))==null||u.addEventListener("submit",async t=>{t.preventDefault();const n=new FormData(t.target),o=Object.fromEntries(n.entries());await w("post-charter-feedback",o),await B(o),p=!0,c()}),y({icons:h})};c(),A("review")}window.addEventListener("DOMContentLoaded",F);
