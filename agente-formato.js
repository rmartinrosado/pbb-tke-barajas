/* ===== v1217 (07/12/2026): RESPUESTAS DEL AGENTE MÁS LEGIBLES =====
   La respuesta del agente ya no es un bloque de texto seguido:
   · se parte en APARTADOS NUMERADOS (títulos «## …», títulos en MAYÚSCULAS o los conocidos: Hechos de campo, Hipótesis,
     Comprobaciones pendientes, Actuación, Mediciones…), con el título en azul y negrita y su número;
   · cada apartado se pliega/despliega con un toque. Abiertos de entrada: el primero y los de ACTUACIÓN y MEDICIONES EN CAMPO
     (lo que sirve para resolver ya); el resto, plegados para hacer menos scroll;
   · las REFERENCIAS DOCUMENTALES (hechos documentales, cotejo de planos, fuentes, referencias) van al final, plegadas y en gris;
   · párrafos separados, viñetas y pasos numerados con aire entre líneas, tablas como tablas, valores medidos (24,1 V…)
     resaltados en amarillo y bornas / componentes (E-X51:29, E-A2 8.1, C-S15…) en negrita monoespaciada. ===== */
(function(){"use strict";
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const CONOC=/^(hechos? (documentales?|de campo)|hip[oó]tesis|comprobaci[oó]n(es)?( pendientes?)?|actuaci[oó]n.*|medici[oó]n(es)?.*|medidas?.*|siguiente(s)? paso.*|pr[oó]ximo paso.*|qu[eé] hacer.*|diagn[oó]stico.*|conclusi[oó]n(es)?|resumen|puentes? provisional(es)?.*|causas? probables?.*|prueba funcional.*|referencias?.*|fuentes?.*|cotejo.*|discrepancias?.*|seguridad.*|precauci[oó]n(es)?.*)$/i;
const DOC=/document|referenc|fuente|cotejo|plano|bibliograf|discrepanc|citas?\b/i;
const CAMPO=/actuaci|medi[cd]|comprob|prueba|paso|puente|qu[eé] hacer|reparar|resolver|de campo|soltar|sacar|seguridad|precauci/i;
function titulo(l){const t=l.trim();if(!t||t.length>70)return null;
 let m=/^#{1,4}\s*(.+?)\s*#*$/.exec(t);if(m)return m[1].replace(/^\d+[.)]\s*/,"").replace(/:$/,"").trim();
 const s=t.replace(/^\d+[.)]\s*/,"").replace(/:$/,"").trim();if(!s||/[.;,]$/.test(s))return null;
 if(/[a-záéíóúñ]/.test(s)===false&&/[A-ZÁÉÍÓÚÑ]{3}/.test(s)&&s.split(/\s+/).length<=8&&!/\d+[.,]?\d*\s?V\b/.test(s))return s;
 if(CONOC.test(s)&&s.split(/\s+/).length<=8)return s;return null}
function inl(s){let h=E(s);
 h=h.replace(/\*\*(.+?)\*\*/g,"<b>$1</b>");
 h=h.replace(/(^|[\s(«])([+-]?\d+(?:[.,]\d+)?\s?(?:VDC|VAC|Vcc|Vca|mA|kΩ|Ω|ohm(?:ios)?|bar|Hz|V|A|ms|s|%|°C)(?![A-Za-z0-9]))/g,'$1<span class="agf-med">$2</span>');
 h=h.replace(/\b([A-Z]{1,4}\d?-[A-Z]{1,4}\d+(?:\.\d+)?(?:[:\s]\d+(?:\.\d+)?)?)(?![\w-])/g,'<span class="agf-cod">$1</span>');
 return h}
function tabla(ls){const fil=ls.filter(l=>!/^\|?\s*:?-{2,}/.test(l.trim())).map(l=>l.trim().replace(/^\||\|$/g,"").split("|").map(c=>c.trim()));
 if(!fil.length)return "";const [c,...r]=fil;
 return `<div class="agf-tw"><table class="agf-t"><thead><tr>${c.map(x=>`<th>${inl(x)}</th>`).join("")}</tr></thead><tbody>${r.map(f=>`<tr>${f.map(x=>`<td>${inl(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`}
function cuerpo(txt){const L=String(txt||"").split("\n");const out=[];let i=0;
 while(i<L.length){const l=L[i],t=l.trim();
  if(!t){i++;continue}
  if(/^\|.*\|\s*$/.test(t)){const b=[];while(i<L.length&&/^\|/.test(L[i].trim())){b.push(L[i]);i++}out.push(tabla(b));continue}
  if(/^([•·▪*-]|\d+[.)])\s+/.test(t)){const num=/^\d+[.)]/.test(t);const it=[];
   while(i<L.length){const u=L[i].trim();if(!u){if(i+1<L.length&&/^([•·▪*-]|\d+[.)])\s+/.test(L[i+1].trim())){i++;continue}break}
    const m=/^([•·▪*-]|\d+[.)])\s+(.*)$/.exec(u);
    if(m){const sub=/^\s{2,}/.test(L[i]);it.push({n:/\d/.test(m[1])?m[1].replace(/[.)]/,""):"",t:m[2],sub})}
    else if(it.length&&!/^\|/.test(u)&&!titulo(u))it[it.length-1].t+=" "+u;else break;i++}
   out.push(`<ul class="agf-l${num?" agf-n":""}">${it.map(x=>`<li class="${x.sub?"agf-sub":""}">${x.n?`<span class="agf-ln">${E(x.n)}</span>`:""}<span>${inl(x.t)}</span></li>`).join("")}</ul>`);continue}
  const p=[];while(i<L.length&&L[i].trim()&&!/^\|/.test(L[i].trim())&&!/^([•·▪*-]|\d+[.)])\s+/.test(L[i].trim())){p.push(L[i].trim());i++}
  out.push(`<p class="agf-p">${p.map(inl).join("<br>")}</p>`)}
 return out.join("")}
window.agFormatea=function(text){const w=document.createElement("div");w.className="agf";
 const L=String(text||"").replace(/\r/g,"").split("\n");const sec=[];let intro=[],cur=null;
 for(const l of L){const h=titulo(l);if(h){cur={t:h,b:[]};sec.push(cur);continue}(cur?cur.b:intro).push(l)}
 if(!sec.length){w.innerHTML=cuerpo(text);return w}
 let h="";const it=intro.join("\n").trim();if(it)h+=`<div class="agf-intro">${cuerpo(it)}</div>`;
 const main=sec.filter(s=>!DOC.test(s.t)),doc=sec.filter(s=>DOC.test(s.t));
 /* v1290: apartados PLEGADOS de entrada; solo se abre la resolución / diagnóstico / reparación final. Los croquis (puente, soltar hilo, recorrido) van antes, a la vista */
 main.forEach((s,k)=>{const abre=/(diagn[oó]stico|reparaci[oó]n|resoluci[oó]n|conclusi[oó]n) final|^resoluci[oó]n$|^diagn[oó]stico$/i.test(String(s.t).trim());const b=s.b.join("\n").trim();
  h+=`<details class="agf-s${CAMPO.test(s.t)?" agf-campo":""}"${abre?" open":""}><summary><span class="agf-num">${k+1}</span><span class="agf-tt">${E(s.t)}</span></summary><div class="agf-b">${b?cuerpo(b):'<p class="agf-p agf-vac">—</p>'}</div></details>`});
 doc.forEach(s=>{const b=s.b.join("\n").trim();
  h+=`<details class="agf-s agf-doc"><summary><span class="agf-num">📎</span><span class="agf-tt">${E(s.t)}</span></summary><div class="agf-b">${b?cuerpo(b):""}</div></details>`});
 w.innerHTML=h;return w};
const st=document.createElement("style");st.textContent=`
.pbb-agent-msg.agf-on{white-space:normal}
.agf{line-height:1.5;font-size:15px}
.agf-intro{margin:0 0 8px}
.agf-p{margin:0 0 10px}.agf-p:last-child{margin-bottom:2px}
.agf-l{list-style:none;margin:0 0 10px;padding:0;display:flex;flex-direction:column;gap:8px}
.agf-l li{display:flex;gap:8px;align-items:flex-start}
.agf-l:not(.agf-n) li::before{content:"•";color:#60a5fa;font-weight:900;flex:none;line-height:1.5}
.agf-l li.agf-sub{margin-left:18px;font-size:14px;opacity:.92}
.agf-ln{flex:none;min-width:22px;height:22px;border-radius:6px;background:#1e3a8a;color:#dbeafe;font:800 12px/22px ui-monospace,Menlo,monospace;text-align:center;margin-top:1px}
.agf-s{border:1px solid #334155;border-radius:10px;margin:8px 0;background:#0f172a66;overflow:hidden}
.agf-s>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:9px;padding:10px 12px;font-weight:800;color:#60a5fa;font-size:15.5px;-webkit-tap-highlight-color:transparent}
.agf-s>summary::-webkit-details-marker{display:none}
.agf-s>summary::after{content:"▾";margin-left:auto;color:#60a5fa;transition:transform .15s;flex:none}
/* v1294: las cajas de los apartados se ajustan al ancho del chat; el texto parte línea (también códigos con su nombre) */
.agf,.agf-s,.agf-b,.agf-intro{max-width:100%;min-width:0;box-sizing:border-box}
.agf-b,.agf-intro,.agf-p,.agf-l{overflow-wrap:anywhere;word-break:normal}
.agf .agf-cod{white-space:normal!important}
.agf .agf-cod .elnm{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;font-weight:700}
.pbb-agent-ai .agf table{display:block;max-width:100%;overflow-x:auto}
.agf-s:not([open])>summary::after{transform:rotate(-90deg)}
.agf-num{flex:none;min-width:26px;height:26px;border-radius:8px;background:#2563eb;color:#fff;font:900 14px/26px ui-monospace,Menlo,monospace;text-align:center}
.agf-tt{text-transform:uppercase;letter-spacing:.3px;font-size:1.14em}
.agf-b{padding:2px 12px 10px;border-top:1px solid #33415588}
.agf-campo{border-color:#2563eb99}
.agf-doc{border-color:#47556966;background:transparent}
.agf-doc>summary{color:#94a3b8;font-weight:700;font-size:13.5px}.agf-doc>summary::after{color:#94a3b8}
.agf-doc .agf-num{background:transparent;font-size:15px}
.agf-doc .agf-b{font-size:13px;opacity:.85}
.agf-med{background:#facc1526;color:#fde047;font-weight:800;border-radius:4px;padding:0 3px;white-space:nowrap}
.agf-cod{font:700 .93em ui-monospace,Menlo,monospace;color:#e2e8f0;white-space:nowrap}
.agf-vac{opacity:.5}
.agf-tw{overflow-x:auto;margin:0 0 10px}
.agf-t{border-collapse:collapse;font-size:12.5px;min-width:100%}
.agf-t th,.agf-t td{border:1px solid #334155;padding:4px 6px;text-align:left;vertical-align:top}
.agf-t th{background:#1e293b;color:#93c5fd}
html.lt .agf-s{background:#f8fafc;border-color:#cbd5e1}html.lt .agf-s>summary,html.lt .agf-s>summary::after{color:#1d4ed8}
html.lt .agf-med{background:#fef08a;color:#713f12}html.lt .agf-cod{color:#0f172a}
html.lt .agf-t th{background:#e2e8f0;color:#1e3a8a}html.lt .agf-t th,html.lt .agf-t td{border-color:#cbd5e1}`;
document.head.appendChild(st);
})();
