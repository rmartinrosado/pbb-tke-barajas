/* ===== v1330 · FASE 6.5 · VOZ MANOS LIBRES =====
   Para medir con guantes y el polímetro en la mano:
   · window.pbbHabla(texto) lee en voz alta (voz española del iPhone).
   · window.pbbEscucha() escucha una frase (reconocimiento de voz del iPhone, es-ES).
   · window.pbbNumeroVoz(frase) → número: «veinticuatro coma uno», «23,9», «cero», «no hay tensión» (0), «veintitrés con ocho».
   · En «📏 Medir la ruta del hilo»: botón «🎙 Manos libres». Lee el punto («Punto 4: +ET-X51:1, esperado 24 voltios»), escucha la
     medida, la escribe, dice si está bien o mal y pasa al siguiente. Al localizar el fallo lo dice en voz alta y para.
     «para», «parar», «stop» o el botón ⏹ lo detienen; «repite» vuelve a leer el punto; «salta» pasa al siguiente.
   Si el iPhone no deja escuchar seguido, cada punto pide un toque en el botón grande (vale con guantes). ===== */
(function(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  window.pbbHabla=function(t){return new Promise(res=>{try{if(!window.speechSynthesis)return res();speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(String(t).replace(/\+/g,"").replace(/:/g," ").replace(/≈/g,"").replace(/\bV\b/g,"voltios"));
    u.lang="es-ES";u.rate=1.02;const v=speechSynthesis.getVoices().find(x=>/^es(-|_)ES/i.test(x.lang));if(v)u.voice=v;
    u.onend=()=>res();u.onerror=()=>res();speechSynthesis.speak(u);setTimeout(res,12000)}catch(_){res()}})};
  window.pbbEscucha=function(){return new Promise(res=>{if(!SR)return res(null);let r;try{r=new SR()}catch(_){return res(null)}
    r.lang="es-ES";r.interimResults=false;r.maxAlternatives=3;let hecho=false;const fin=t=>{if(hecho)return;hecho=true;try{r.stop()}catch(_){}res(t)};
    r.onresult=e=>{const alt=[...e.results[0]].map(a=>a.transcript);fin(alt.find(a=>window.pbbNumeroVoz(a)!=null)||alt[0]||"")};
    r.onerror=e=>fin(e&&e.error=="not-allowed"?"__sinpermiso":"");r.onend=()=>fin("");try{r.start()}catch(_){fin(null)}setTimeout(()=>fin(""),9000)})};
  const U={cero:0,uno:1,un:1,una:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,once:11,doce:12,trece:13,catorce:14,quince:15,
    dieciseis:16,diecisiete:17,dieciocho:18,diecinueve:19,veinte:20,veintiuno:21,veintiun:21,veintidos:22,veintitres:23,veinticuatro:24,veinticinco:25,
    veintiseis:26,veintisiete:27,veintiocho:28,veintinueve:29,treinta:30,cuarenta:40,cincuenta:50};
  const nrm=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  function entero(ws){let n=null;for(let k=0;k<ws.length;k++){const w=ws[k];if(w in U){n=(n||0)+U[w]}else if(w=="y"&&n!=null){}else if(/^\d+$/.test(w)){n=(n||0)+ +w}else if(n!=null)break}return n}
  window.pbbNumeroVoz=function(t){const s=nrm(t).trim();if(!s)return null;
    if(/\b(no hay|sin) (tension|nada|voltaje)|\bnada\b/.test(s))return 0;
    const m=s.match(/-?\d+(?:[.,]\d+)?/);if(m&&!/\d\s+(coma|con|punto)\s+/.test(s))return parseFloat(m[0].replace(",","."));
    const p=s.replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(Boolean);const k=p.findIndex(w=>w=="coma"||w=="con"||w=="punto");
    const a=entero(k>=0?p.slice(0,k):p);if(a==null)return null;if(k<0)return a;
    const dec=p.slice(k+1);const d=dec.length&&/^\d+$/.test(dec[0])?dec[0]:(()=>{const x=entero(dec);return x==null?"":String(x)})();
    return d===""?a:parseFloat(a+"."+d)};
  window.pbbVozDisponible=()=>({habla:!!window.speechSynthesis,escucha:!!SR});

  /* ---------- manos libres en «Medir la ruta» ---------- */
  let activo=false;
  const st=document.createElement("style");
  st.textContent=`.mrVz{display:flex;gap:6px;margin:6px 0 8px}.mrVz button{flex:1;margin:0!important;padding:12px 6px!important;font-size:15px!important;font-weight:800}
.mrVz .on{background:#dc2626!important;color:#fff!important;border-color:#dc2626!important;animation:mrvz 1.2s ease-in-out infinite}
@keyframes mrvz{50%{opacity:.6}}.mrVt{font-size:13px;min-height:18px;margin-bottom:4px;opacity:.85}.mrP.vz{box-shadow:0 0 0 3px #f97316}`;
  document.head.appendChild(st);
  const decir=t=>{const e=document.querySelector("#sheetc .mrVt");if(e)e.textContent=t;return window.pbbHabla(t)};
  async function bucle(){const sc=document.getElementById("sheetc");if(!sc)return;let fallos=0;
    while(activo){const ins=[...sc.querySelectorAll(".mrV")];const j=ins.findIndex(x=>!x.value.trim());
      const d=sc.querySelector(".mrD");if(d){await decir("Fallo localizado. "+d.textContent.replace(/^⚠\s*/,"").replace(/Qué revisar:/," Revisa:"));break}
      if(j<0){await decir("Ruta completa. Todos los puntos medidos.");break}
      const row=ins[j].closest(".mrP");sc.querySelectorAll(".mrP.vz").forEach(x=>x.classList.remove("vz"));if(row){row.classList.add("vz");try{row.scrollIntoView({block:"center",behavior:"smooth"})}catch(_){}}
      const nodo=(row&&row.querySelector(".mrX b")||{}).textContent||"";const esp=((row&&row.querySelector(".mrX small")||{}).textContent||"").replace(/·\s*folio.*$/,"");
      await decir(`Punto ${j+1}: ${nodo}. ${esp}.`);if(!activo)break;
      const t=await window.pbbEscucha();if(!activo)break;
      if(t==null){await decir("Este móvil no deja usar el micrófono aquí. Escribe las medidas.");break}
      if(t=="__sinpermiso"){await decir("Sin permiso de micrófono. Actívalo en Ajustes, Safari, Micrófono.");break}
      const s=nrm(t);if(/\b(para|parar|stop|terminar|fin)\b/.test(s))break;if(/\brepite\b|\botra vez\b/.test(s))continue;
      if(/\bsalta\b|\bsiguiente\b/.test(s)){ins[j].value="-";continue}
      const n=window.pbbNumeroVoz(t);
      if(n==null){if(++fallos>=2){await decir("No te entiendo. Toca Manos libres para seguir.");break}await decir("No te he entendido. Di el valor, por ejemplo veinticuatro coma uno.");continue}
      fallos=0;ins[j].value=String(n).replace(".",",");ins[j].dispatchEvent(new Event("change",{bubbles:true}));
      await new Promise(r=>setTimeout(r,250));const ok=row&&row.classList.contains("ok"),ko=row&&row.classList.contains("ko");
      await decir(`${String(n).replace(".",",")} voltios, ${ok?"bien":ko?"mal":"anotado"}.`)}
    activo=false;sc.querySelectorAll(".mrP.vz").forEach(x=>x.classList.remove("vz"));pinta()}
  function pinta(){const sc=document.getElementById("sheetc");if(!sc||!sc.querySelector(".mrH"))return;let w=sc.querySelector(".mrVz");
    if(!w){w=document.createElement("div");w.className="mrVz";const t=document.createElement("div");t.className="mrVt";const ref=sc.querySelector(".mrI");if(!ref)return;ref.after(w);w.after(t)}
    const V=window.pbbVozDisponible();const h=activo?`<button type="button" class="on" onclick="pbbManosLibres(false)">⏹ Parar</button>`:
      `<button type="button" class="pri" onclick="pbbManosLibres(true)">🎙 Manos libres</button>`+(V.habla?`<button type="button" class="sec" onclick="pbbLeePunto()">🔊 Leer punto</button>`:"");
    if(w.innerHTML!==h)w.innerHTML=h}
  window.pbbManosLibres=function(on){if(!on){activo=false;try{speechSynthesis.cancel()}catch(_){}pinta();return}if(activo)return;activo=true;pinta();bucle()};
  window.pbbLeePunto=function(){const sc=document.getElementById("sheetc");const ins=[...sc.querySelectorAll(".mrV")];const j=Math.max(0,ins.findIndex(x=>!x.value.trim()));const row=ins[j]&&ins[j].closest(".mrP");if(!row)return;
    decir(`Punto ${j+1}: ${(row.querySelector(".mrX b")||{}).textContent||""}. ${((row.querySelector(".mrX small")||{}).textContent||"").replace(/·\s*folio.*$/,"")}.`)};
  setInterval(pinta,700);
})();
