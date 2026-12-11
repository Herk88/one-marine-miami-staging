import"./main-BB3tULF2.js";import{c as G,i as O}from"./lucide-CLinycet.js";import{F}from"./catalog-CYMiFCUS.js";import{b as U,c as T}from"./reviews-DW_Ek5o0.js";const P="omm_review_requests_v1",c=[{en:"Birthday Charter",es:"Cumpleaños"},{en:"Bachelorette Celebration",es:"Despedida de Soltera"},{en:"Sandbar Trip",es:"Paseo al Sandbar"},{en:"Corporate Event",es:"Evento Corporativo"},{en:"Sunset Proposal",es:"Propuesta de Matrimonio"},{en:"Private Miami Charter",es:"Chárter Privado en Miami"}];function H(){const a=(window.location.pathname||"/").replace(/\/review-request\.html.*$/,"/");return a.endsWith("/")?a:`${a}/`}function N(){try{return JSON.parse(localStorage.getItem(P)||"[]")}catch{return[]}}function j(p){try{localStorage.setItem(P,JSON.stringify(p.slice(0,20)))}catch{}}function q(){var k;const p=document.getElementById("review-request-app");if(!p)return;const a=new URLSearchParams(window.location.search);let u=(a.get("guest")||"").trim(),w=(a.get("phone")||"").trim(),E=(a.get("email")||"").trim(),m=(a.get("yacht")||"").trim()||((k=F[6])==null?void 0:k.name)||F[0].name,s=a.get("lang")==="es"?"es":"en",o=(a.get("occasion")||"").trim()||(s==="es"?c[0].es:c[0].en),g="",i=N();const D=()=>{const e=U({origin:window.location.origin,basePath:H(),guest:u,yacht:m,occasion:o,lang:s}),r=T({guest:u,yacht:m,occasion:o,lang:s,reviewUrl:e});return{reviewUrl:e,message:r}},x=e=>{i=[{at:new Date().toLocaleString(),guest:u||"Charter Guest",yacht:m,lang:s.toUpperCase(),channel:e},...i].slice(0,15),j(i),C()},C=()=>{const e=document.getElementById("rr-history");if(e){if(!i.length){e.innerHTML=`<p class="text-xs text-[#9C8772] italic">${s==="es"?"Aún no hay solicitudes registradas en este dispositivo.":"No review requests logged on this device yet."}</p>`;return}e.innerHTML=i.map(r=>`
        <div class="flex items-center justify-between gap-2 py-2.5 border-b border-[#D8A96B]/15 text-xs">
          <div>
            <strong class="text-[#FAF3E8]">${r.guest}</strong>
            <span class="text-[#BFA992]">· ${r.yacht} (${r.lang})</span>
          </div>
          <div class="text-right text-[11px] text-[#9C8772]">${r.channel} · ${r.at}</div>
        </div>`).join("")}},l=()=>{const{reviewUrl:e,message:r}=D(),B=document.getElementById("rr-url"),b=document.getElementById("rr-message"),v=document.getElementById("rr-preview-link"),y=document.getElementById("rr-wa-link"),h=document.getElementById("rr-sms-link"),f=document.getElementById("rr-mail-link");B&&(B.value=e),b&&(b.value=r),v&&(v.href=e);const d=(w||"").replace(/\D/g,"");if(y&&(y.href=d?`https://wa.me/${d}?text=${encodeURIComponent(r)}`:`https://wa.me/?text=${encodeURIComponent(r)}`),h&&(h.href=`sms:${d||""}?&body=${encodeURIComponent(r)}`),f){const A=s==="es"?"Gracias por navegar con One Marine Miami ★":"Thank you for chartering with One Marine Miami ★";f.href=`mailto:${encodeURIComponent(E||"")}?subject=${encodeURIComponent(A)}&body=${encodeURIComponent(r)}`}},$=()=>{var b,v,y,h,f,d,A,I,L,M,R,S;const e=s==="es",{reviewUrl:r,message:B}=D();p.innerHTML=`
      <div class="min-h-[100svh] bg-[#140F0C] px-4 py-8">
        <div class="max-w-4xl mx-auto space-y-6">
          <header class="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#D8A96B]/20">
            <div class="flex items-center gap-3">
              <img src="/one-marine-miami-staging/media/brand/OneMarineLogo.png" alt="One Marine Miami" class="h-9 w-auto object-contain brightness-0 invert" />
              <div>
                <div class="text-[10px] uppercase tracking-[0.24em] text-[#D8A96B] font-semibold">${e?"Herramienta Interna · Tripulación y Concierge":"Crew & Concierge Tool · Post-Charter"}</div>
                <h1 class="font-luxury text-2xl sm:text-3xl text-[#FAF3E8]">${e?"Generador de Solicitud de Reseñas":"Review Request Generator"}</h1>
              </div>
            </div>
            <div class="flex items-center gap-2.5 text-xs">
              <a href="./index.html" class="px-3.5 py-2 rounded-full border border-[#D8A96B]/30 text-[#DDD0BE] hover:text-[#FAF3E8]">← ${e?"Inicio":"Main Site"}</a>
              <button id="rr-ui-lang" type="button" class="px-3.5 py-2 rounded-full bg-[#241B15] border border-[#D8A96B]/30 font-semibold text-[#FAF3E8]">
                ${e?"Idioma: ES":"Language: EN"}
              </button>
            </div>
          </header>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <!-- Left Form -->
            <div class="lg:col-span-5 bg-[#1C1510] border border-[#D8A96B]/25 rounded-3xl p-6 space-y-4">
              <div>
                <label class="block text-[11px] uppercase tracking-wider text-[#BFA992] mb-1">${e?"Nombre del Cliente":"Guest Name"}</label>
                <input id="rr-guest" type="text" value="${u}" placeholder="${e?"Ej. Natalia Guzman":"e.g. Natalia Guzman"}" class="w-full bg-[#140F0C] border border-[#D8A96B]/25 rounded-xl px-3.5 py-2.5 text-xs text-[#FAF3E8] placeholder-[#9C8772] focus:outline-none focus:border-[#D8A96B]" />
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                <div>
                  <label class="block text-[11px] uppercase tracking-wider text-[#BFA992] mb-1">${e?"Teléfono / WhatsApp (con código)":"Guest Phone / WhatsApp"}</label>
                  <input id="rr-phone" type="tel" value="${w}" placeholder="+1 305 555 0199" class="w-full bg-[#140F0C] border border-[#D8A96B]/25 rounded-xl px-3.5 py-2.5 text-xs text-[#FAF3E8] placeholder-[#9C8772] focus:outline-none focus:border-[#D8A96B]" />
                </div>
                <div>
                  <label class="block text-[11px] uppercase tracking-wider text-[#BFA992] mb-1">${e?"Correo (opcional)":"Guest Email (optional)"}</label>
                  <input id="rr-email" type="email" value="${E}" placeholder="guest@email.com" class="w-full bg-[#140F0C] border border-[#D8A96B]/25 rounded-xl px-3.5 py-2.5 text-xs text-[#FAF3E8] placeholder-[#9C8772] focus:outline-none focus:border-[#D8A96B]" />
                </div>
              </div>
              <div>
                <label class="block text-[11px] uppercase tracking-wider text-[#BFA992] mb-1">${e?"Yate del Chárter":"Charter Yacht"}</label>
                <select id="rr-yacht" class="w-full bg-[#140F0C] border border-[#D8A96B]/25 rounded-xl px-3.5 py-2.5 text-xs text-[#FAF3E8] focus:outline-none focus:border-[#D8A96B]">
                  ${F.map(t=>`<option value="${t.name}" ${t.name===m?"selected":""}>${t.name}</option>`).join("")}
                </select>
              </div>
              <div>
                <label class="block text-[11px] uppercase tracking-wider text-[#BFA992] mb-1">${e?"Ocasión":"Charter Occasion"}</label>
                <select id="rr-occasion" class="w-full bg-[#140F0C] border border-[#D8A96B]/25 rounded-xl px-3.5 py-2.5 text-xs text-[#FAF3E8] focus:outline-none focus:border-[#D8A96B]">
                  ${c.map(t=>{const n=e?t.es:t.en;return`<option value="${n}" ${n===o?"selected":""}>${n}</option>`}).join("")}
                </select>
              </div>
            </div>

            <!-- Right Live Preview & Actions -->
            <div class="lg:col-span-7 bg-[#241B15] border border-[#D8A96B]/30 rounded-3xl p-6 space-y-4">
              <div>
                <label class="block text-[11px] uppercase tracking-wider text-[#D8A96B] font-semibold mb-1.5">${e?"Enlace Personalizado del Cliente (1 clic)":"Personalized Guest Review Gate URL"}</label>
                <div class="flex gap-2">
                  <input id="rr-url" type="text" readonly value="${r}" class="flex-1 bg-[#140F0C] border border-[#D8A96B]/25 rounded-xl px-3 py-2 text-[11px] text-[#F3D9AD]" />
                  <button id="rr-copy-url" type="button" class="px-3.5 py-2 rounded-xl bg-[#1C1510] border border-[#D8A96B]/35 text-xs font-semibold text-[#FAF3E8] hover:border-[#D8A96B]">${e?"Copiar Link":"Copy Link"}</button>
                </div>
              </div>

              <div>
                <label class="block text-[11px] uppercase tracking-wider text-[#BFA992] mb-1.5">${e?"Mensaje Listo Para Enviar (editable)":"Ready-to-Send Follow-Up Message (editable)"}</label>
                <textarea id="rr-message" rows="6" class="w-full bg-[#140F0C] border border-[#D8A96B]/25 rounded-xl px-3.5 py-3 text-xs text-[#FAF3E8] leading-relaxed focus:outline-none focus:border-[#D8A96B]">${B}</textarea>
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
                  <span>${e?"Copiar Mensaje":"Copy Message"}</span>
                </button>
                <a id="rr-preview-link" href="${r}" target="_blank" rel="noopener noreferrer" class="col-span-1 sm:col-span-2 py-2.5 px-4 rounded-xl bg-[#140F0C] border border-[#D8A96B]/30 text-[#F3D9AD] hover:bg-[#1C1510] text-xs font-medium flex items-center justify-center gap-1.5">
                  <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
                  <span>${e?"Abrir Vista del Cliente →":"Preview Guest Page →"}</span>
                </a>
              </div>
              <p id="rr-status" class="text-[11px] text-[#F3D9AD] h-4">${g}</p>
            </div>
          </div>

          <!-- Sent Log -->
          <div class="bg-[#1C1510] border border-[#D8A96B]/20 rounded-3xl p-6">
            <div class="flex items-center justify-between gap-3 mb-3">
              <h2 class="text-xs uppercase tracking-[0.22em] text-[#D8A96B] font-semibold">${e?"Historial Reciente de Solicitudes":"Recent Review Requests Sent"}</h2>
              <button id="rr-clear-log" type="button" class="text-[11px] text-[#BFA992] hover:text-[#FAF3E8]">${e?"Limpiar Historial":"Clear Log"}</button>
            </div>
            <div id="rr-history"></div>
          </div>
        </div>
      </div>
    `,(b=document.getElementById("rr-ui-lang"))==null||b.addEventListener("click",()=>{s=s==="en"?"es":"en";const t=c.findIndex(n=>n.en===o||n.es===o);t>=0&&(o=s==="es"?c[t].es:c[t].en),$()}),(v=document.getElementById("rr-guest"))==null||v.addEventListener("input",t=>{u=t.target.value,l()}),(y=document.getElementById("rr-phone"))==null||y.addEventListener("input",t=>{w=t.target.value,l()}),(h=document.getElementById("rr-email"))==null||h.addEventListener("input",t=>{E=t.target.value,l()}),(f=document.getElementById("rr-yacht"))==null||f.addEventListener("change",t=>{m=t.target.value,l()}),(d=document.getElementById("rr-occasion"))==null||d.addEventListener("change",t=>{o=t.target.value,l()}),(A=document.getElementById("rr-copy-url"))==null||A.addEventListener("click",async()=>{var n;const t=((n=document.getElementById("rr-url"))==null?void 0:n.value)||"";try{await navigator.clipboard.writeText(t)}catch{}g=e?"¡Enlace copiado!":"Guest review link copied!",document.getElementById("rr-status").textContent=g,x("Copy Link")}),(I=document.getElementById("rr-copy-msg"))==null||I.addEventListener("click",async()=>{var n;const t=((n=document.getElementById("rr-message"))==null?void 0:n.value)||"";try{await navigator.clipboard.writeText(t)}catch{}g=e?"¡Mensaje copiado al portapapeles!":"Follow-up message copied!",document.getElementById("rr-status").textContent=g,x("Copy Message")}),(L=document.getElementById("rr-wa-link"))==null||L.addEventListener("click",()=>x("WhatsApp")),(M=document.getElementById("rr-sms-link"))==null||M.addEventListener("click",()=>x("SMS")),(R=document.getElementById("rr-mail-link"))==null||R.addEventListener("click",()=>x("Email")),(S=document.getElementById("rr-clear-log"))==null||S.addEventListener("click",()=>{i=[],j([]),C()}),l(),C(),G({icons:O})};$()}window.addEventListener("DOMContentLoaded",q);
