/* ===== v1329 · FASE 6.4 · QR POR PBB =====
   Cada pasarela lleva una etiqueta QR con la dirección «…/pbb-tke-barajas/?pbb=586».
   · Escanear DENTRO de la app (funciona en la PWA del iPhone): 📷 junto a «Posición» en la Actuación (SOS) → pone la posición y
     pasa a la Alarma Magelis; y «📷 ESCANEAR PBB» en el menú de mantener pulsado el SOS → ficha de la PBB.
   · Con la cámara del iPhone: abre la dirección en Safari → si hay sesión, ficha de la PBB.
   · Ficha de la PBB (window.pbbFicha(pos)): OT abiertas, puentes puestos, 🆘 SOS con esta posición, 📊 Historial.
   · Admin: menú lateral → «Etiquetas QR»: PDF A4 con una etiqueta por posición (3 × 5 por hoja) para imprimir y pegar.
   Librerías del CDN (se guardan en el móvil la primera vez): jsQR (leer) y qrcode-generator (crear). ===== */
(function(){
  const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const BASE="https://rmartinrosado.github.io/pbb-tke-barajas/";
  const L=()=>{try{return Array.isArray(inc)?inc:[]}catch(_){return []}};
  const P=s=>String(s||"").toUpperCase().trim();
  window.pbbQrTexto=pos=>BASE+"?pbb="+encodeURIComponent(String(pos).trim());
  window.pbbQrPos=t=>{const s=String(t||"").trim();let m=s.match(/[?&]pbb=([A-Za-z0-9-]{1,8})/);if(m)return P(decodeURIComponent(m[1]));
    m=s.match(/^(?:PBB\s*)?([A-Z]?\d{2,4}[A-Z]?)$/i);return m?P(m[1]):""};
  const carga=(src,g)=>new Promise((res,rej)=>{if(window[g])return res();const x=document.createElement("script");x.src=src;x.onload=()=>res();x.onerror=rej;document.head.appendChild(x)});

  /* ---------- escáner ---------- */
  const st=document.createElement("style");
  st.textContent=`#qrsc{position:fixed;inset:0;z-index:2147483000;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center}
#qrsc video{width:100%;height:100%;object-fit:cover}#qrsc .mk{position:absolute;width:62vw;max-width:300px;aspect-ratio:1;border:3px solid #f97316;border-radius:18px;box-shadow:0 0 0 100vmax #0008}
#qrsc .tx{position:absolute;top:calc(env(safe-area-inset-top) + 60px);left:0;right:0;text-align:center;color:#fff;font:800 16px system-ui}
#qrsc button{position:absolute;bottom:calc(env(safe-area-inset-bottom) + 30px);padding:14px 26px;border-radius:14px;border:0;font:800 16px system-ui;background:#fff;color:#111}
.qrb.qrbsuelto{position:absolute!important;top:-4px;right:0;width:auto!important;margin:0!important;padding:3px 9px!important;line-height:1.2;z-index:2}
.qrb svg{width:22px;height:22px}
.pfh h2{margin:2px 0 8px;font-size:21px}.pfh .ac{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0}.pfh .ac button{margin:0!important;padding:12px 6px!important}
.pfh .it{border:1px solid #8885;border-radius:10px;padding:8px 10px;margin:5px 0;font-size:13.5px;cursor:pointer}.pfh .it small{display:block;opacity:.7}
.pfh .vac{opacity:.7;font-size:13px;margin:4px 0}`;
  document.head.appendChild(st);
  let vivo=null;
  window.pbbEscanear=async function(cb){if(vivo)return;
    const ov=document.createElement("div");ov.id="qrsc";ov.innerHTML=`<video playsinline muted></video><div class="mk"></div><div class="tx">Apunta a la etiqueta QR de la PBB</div><button type="button">Cancelar</button>`;
    document.body.appendChild(ov);let stream=null,fin=false;const cierra=()=>{fin=true;vivo=null;try{stream&&stream.getTracks().forEach(t=>t.stop())}catch(_){}ov.remove()};
    vivo=cierra;ov.querySelector("button").onclick=cierra;
    try{await carga("https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js","jsQR")}catch(_){cierra();try{msg("Sin conexión para el lector QR la primera vez: escribe la posición")}catch(__){}return}
    try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"},audio:false})}catch(e){cierra();try{msg("Sin permiso de cámara: actívalo en Ajustes → Safari → Cámara")}catch(__){}return}
    const v=ov.querySelector("video");v.srcObject=stream;try{await v.play()}catch(_){}
    const c=document.createElement("canvas"),g=c.getContext("2d",{willReadFrequently:true});
    const paso=()=>{if(fin)return;if(v.readyState>=2&&v.videoWidth){const w=Math.min(640,v.videoWidth),h=Math.round(w*v.videoHeight/v.videoWidth);c.width=w;c.height=h;g.drawImage(v,0,0,w,h);
        const r=window.jsQR(g.getImageData(0,0,w,h).data,w,h,{inversionAttempts:"dontInvert"});
        if(r&&r.data){const pos=window.pbbQrPos(r.data);if(pos){try{window.pbbHaptica&&window.pbbHaptica()}catch(_){}cierra();cb(pos,r.data);return}}}
      requestAnimationFrame(paso)};requestAnimationFrame(paso)};

  /* ---------- ficha de la PBB ---------- */
  window.pbbFicha=function(pos){pos=P(pos);const sh=document.getElementById("sheet"),sc=document.getElementById("sheetc");if(!sh||!sc)return;
    const A=L().filter(x=>x.estado!="cerrada"&&P(x.pos)==pos);const Pt=(typeof window.ptesTodos=="function"?window.ptesTodos():[]).filter(x=>P(x.i.pos)==pos);
    let n30=0;try{n30=window.pbbHistStats?window.pbbHistStats(pos).n30:0}catch(_){}
    sc.innerHTML=`<div class="pfh"><div style="display:flex;justify-content:space-between;align-items:center"><h2>PBB ${esc(pos)}</h2><button type="button" class="sec" style="padding:6px 12px" onclick="closeSheet()">✕</button></div>
      ${Pt.length?`<div class="it" style="border-color:#dc2626;background:#dc262612" onclick="ptesTablero()">🔌 <b>${Pt.length} puente${Pt.length>1?"s":""} puesto${Pt.length>1?"s":""}</b><small>${Pt.map(x=>esc(x.p.que)).join(" · ")}</small></div>`:""}
      <div style="font-weight:800;font-size:14px;margin-top:6px">OT abiertas: ${A.length}</div>
      ${A.length?A.map(x=>`<div class="it" onclick="closeSheet();resTec('${esc(x.id)}')"><b>${esc(String(x.alMag||x.desc||"").split("\n")[0].slice(0,80))}</b><small>OT ${esc(x.orden||"")} · ${esc(x.fecha||"")}${x.hIni?" · inicio "+esc(x.hIni):""}${x.espera?" · ⏸ en espera":""} · toca para la Resolución IA</small></div>`).join(""):`<div class="vac">Ninguna.</div>`}
      <div class="ac"><button type="button" class="pri" onclick="pbbSosCon('${esc(pos)}')">🆘 SOS con PBB ${esc(pos)}</button><button type="button" class="sec" onclick="pbbHistPBB('${esc(pos)}')">📊 Historial${n30?` · ${n30} en 30 d`:""}</button></div>
      <button type="button" class="sec" style="width:100%" onclick="pbbEscanear(p=>pbbFicha(p))">📷 Escanear otra PBB</button></div>`;
    sh.style.display="flex"};
  /* abre la Actuación (SOS) con la posición puesta → pasa sola a la alarma */
  window.pbbSosCon=function(pos){try{closeSheet()}catch(_){}try{go("dash")}catch(_){}
    setTimeout(()=>{const k=document.querySelector("#app .sosk");if(k)k.click();let n=0;const t=setInterval(()=>{const p=document.getElementById("sr_p");if(p||++n>30){clearInterval(t);if(!p)return;
      p.value=pos;p.dispatchEvent(new Event("input",{bubbles:true}));p.dispatchEvent(new Event("change",{bubbles:true}));try{window.sosAlarmaLista&&window.sosAlarmaLista()}catch(_){}}},150)},250)};

  /* v1339: 📷 QR en la cabecera de la caja 1 «Avería detectada», a la izquierda del micrófono (antes, encima de «Posición») */
  const IQR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"/><rect x="7" y="7" width="4" height="4"/><rect x="13" y="13" width="4" height="4"/><path d="M13 7h4v2M7 15v2h2"/></svg>';
  const qrClick=e=>{e.preventDefault();e.stopPropagation();window.pbbEscanear(pos=>{const p=document.getElementById("sr_p");if(!p)return;p.value=pos;p.dispatchEvent(new Event("input",{bubbles:true}));p.dispatchEvent(new Event("change",{bubbles:true}));try{window.sosAlarmaLista&&window.sosAlarmaLista()}catch(_){}})};
  const ponQR=()=>{const p=document.getElementById("sr_p");if(!p)return;
    const col=document.querySelector("#sheetc #sostf .sostp1>.sostph .sostcol2");
    let b=document.querySelector("#sheetc .qrb");
    if(!b){b=document.createElement("button");b.type="button";b.className="sec qrb";b.title="Escanear la etiqueta QR de la PBB";b.setAttribute("aria-label","Escanear QR de la PBB");b.innerHTML=IQR;b.onclick=qrClick}
    if(col){b.classList.remove("qrbsuelto");const mic=col.querySelector(".micb");if(b.parentNode!==col||(mic&&b.nextSibling!==mic))col.insertBefore(b,mic||col.firstChild)}
    else if(!b.parentNode){const cont=p.parentNode;if(!cont)return;if(getComputedStyle(cont).position=="static")cont.style.position="relative";b.classList.add("qrbsuelto");cont.appendChild(b)}};
  setInterval(ponQR,500);new MutationObserver(()=>{if(document.getElementById("sr_p"))ponQR()}).observe(document.body,{childList:true,subtree:true});
  /* «📷 ESCANEAR PBB» en el menú del SOS (mantener pulsado) */
  setInterval(()=>{const m=document.getElementById("fabm");if(!m||m.querySelector("[data-a=qr]"))return;
    const b=document.createElement("button");b.type="button";b.dataset.a="qr";b.style.background="#0f766e";b.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V4h3M21 7V4h-3M3 17v3h3M21 17v3h-3M7 12h10"/></svg>Escanear PBB`;
    b.onclick=e=>{e.preventDefault();e.stopPropagation();m.classList.remove("on");const v=document.getElementById("fabv");if(v)v.classList.remove("on");window.pbbEscanear(p=>window.pbbFicha(p))};m.appendChild(b)},1000);
  /* dirección con ?pbb= (cámara del iPhone) */
  (function(){const pos=window.pbbQrPos(location.href);if(!pos)return;let n=0;const t=setInterval(()=>{let ok=false;try{ok=!!user&&L().length>=0&&!document.getElementById("login")}catch(_){}
    if(ok||++n>60){clearInterval(t);if(ok){window.pbbFicha(pos);try{history.replaceState(null,"",location.pathname)}catch(_){}}}},500)})();

  /* ---------- etiquetas para imprimir (admin) ---------- */
  window.pbbEtiquetasQR=async function(){let lista=[];try{lista=(POS||[]).map(String)}catch(_){}if(!lista.length){try{msg("No hay posiciones dadas de alta")}catch(_){}return}
    try{await cargaJsPDF();await carga("https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js","qrcode")}catch(_){try{msg("Hace falta conexión para generar las etiquetas")}catch(__){}return}
    const {jsPDF}=window.jspdf;const d=new jsPDF({unit:"mm",format:"a4"});const cw=63,ch=56,x0=10.5,y0=8;let k=0;
    lista.forEach(pos=>{if(k&&k%15==0)d.addPage();const c=k%3,r=Math.floor((k%15)/3);const x=x0+c*cw,y=y0+r*ch;
      const q=window.qrcode(0,"M");q.addData(window.pbbQrTexto(pos));q.make();const n=q.getModuleCount(),tam=38,m=tam/n,qx=x+cw/2-tam/2,qy=y+4;
      d.setDrawColor(200);d.roundedRect(x+1,y+1,cw-2,ch-2,3,3);d.setFillColor(0,0,0);
      for(let rr=0;rr<n;rr++)for(let cc=0;cc<n;cc++)if(q.isDark(rr,cc))d.rect(qx+cc*m,qy+rr*m,m+0.02,m+0.02,"F"); /* vectorial: nítido al imprimir */
      d.setFont("helvetica","bold");d.setFontSize(16);d.text("PBB "+pos,x+cw/2,y+47,{align:"center"});d.setFont("helvetica","normal");d.setFontSize(7);d.text("TKE Maintenance · escanear para abrir",x+cw/2,y+52,{align:"center"});k++});
    const nom="Etiquetas_QR_PBB.pdf";try{const f=new File([d.output("blob")],nom,{type:"application/pdf"});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:nom});return}}catch(e){if(e&&e.name=="AbortError")return}
    d.save(nom)};
})();
