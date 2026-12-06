/* ===== v1151 (04/12/2026): PLANOS Y ESQUEMAS clasificados POR ZONA DE LA PBB (opción B elegida por el usuario).
   · Cada documento va a una zona (las mismas que Componentes de campo + General, Equipos, Alimentaciones, Informes y Sin clasificar).
   · La zona se propone sola por el nombre del archivo; un administrador la cambia en la ficha («📁 Zona») y queda guardada en
     Supabase (tabla planos_zona, clave = nombre sin el prefijo de fecha) para todos los usuarios.
   · Cada zona es una carpeta plegable con su número de documentos; se recuerda cuáles están abiertas.
   · Dentro de cada zona se sigue pudiendo ordenar arrastrando (planos-orden.js). ===== */
(function(){"use strict";
const ZONAS=[
 ["GEN","🧭","General · toda la PBB","Esquemas completos y documentación que abarca todas las zonas"],
 ["E","⚡","Armario eléctrico (AE)",""],
 ["P","🎛️","Pupitre",""],
 ["C","🚪","Cabina",""],
 ["ET","↔️","Túneles · extensión",""],
 ["IT","↕️","Elevación · inclinación",""],
 ["T","🛞","Traslación · tren de ruedas",""],
 ["R","🔄","Rotonda",""],
 ["SS","🪜","Escalera de servicio",""],
 ["AO","🗄️","Armario AO · CBTH",""],
 ["EQ","✈️","Equipos · AAA · 400 Hz · SVGA",""],
 ["CT","🏢","Alimentaciones · CT",""],
 ["INF","📄","Informes y revisiones","PDF del SOS y revisiones en campo"],
 ["NC","📷","Sin clasificar","Asigna la zona con «📁 Zona» en cada ficha"]];
const ZI=Object.fromEntries(ZONAS.map(z=>[z[0],z]));
const clave=id=>String(id||"").replace(/^\d+_/,"");
/* propuesta automática por el nombre */
function zonaDef(n){const s=String(n||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
 if(/^sos_pbb|revisiones/.test(s))return"INF";
 if(/tensiones_24v|advertencias_hmi/.test(s))return"GEN";
 if(/t87911031210|t4t4s|esquema_507|t87911031230|pbb_504|rcs.?planos|plc_rcs|manual_rcs|tfg|sistema_el/.test(s))return"GEN";
 if(/plc_armario|armario_electrico/.test(s))return"E";
 if(/plc_pupitre|pupitre/.test(s))return"P";
 if(/laser|detector_de_ala|radar|cabina/.test(s))return"C";
 if(/eit-w1|e-x51|it-x51|hidra|elevaci|inclinaci/.test(s))return"IT";
 if(/traslaci|ruedas|borde/.test(s))return"T";
 if(/rotonda/.test(s))return"R";
 if(/escalera/.test(s))return"SS";
 if(/cbth|armario_ao/.test(s))return"AO";
 if(/aaa|pds.?400|conector_hz|400.?hz|svga|rdx|proding/.test(s))return"EQ";
 if(/ct.?s_t4|listado_de_ct|alimentaci/.test(s))return"CT";
 return"NC"}
let OVR={};let cargado=false;
const KA="pbb_planosZonaAbiertas";
const abiertas=()=>{try{return new Set(JSON.parse(localStorage.getItem(KA)||"[]"))}catch(e){return new Set()}};
const guardaAb=s=>{try{localStorage.setItem(KA,JSON.stringify([...s]))}catch(e){}};
async function carga(){try{if(typeof sb=="undefined")return;const r=await sb.from("planos_zona").select("clave,zona");if(!r.error&&r.data){OVR={};r.data.forEach(x=>OVR[x.clave]=x.zona);cargado=true}}catch(e){}}
const zonaDe=id=>{const k=clave(id);const z=OVR[k];return ZI[z]?z:zonaDef(k)};
const idDe=c=>{const b=c.querySelector('button[onclick^="ver("]');const m=b&&/ver\('([^']+)'\)/.exec(b.getAttribute("onclick")||"");return m?m[1]:null};
const esAdmin=()=>{try{return !!admin}catch(e){return false}};
function agrupa(){const pl=document.getElementById("pl");if(!pl)return;
 const sueltas=[...pl.children].filter(c=>c.classList.contains("card")&&idDe(c));
 if(!sueltas.length&&pl.querySelector(".pzs"))return;
 const todas=[...pl.querySelectorAll(".card")].filter(c=>idDe(c));if(!todas.length)return;
 const ab=abiertas();const grupos={};todas.forEach(c=>{const z=zonaDe(idDe(c));(grupos[z]=grupos[z]||[]).push(c)});
 const frag=document.createDocumentFragment();
 ZONAS.forEach(([z,ic,t,d])=>{const L=grupos[z];if(!L||!L.length)return;
  const s=document.createElement("details");s.className="pzs";s.dataset.z=z;if(ab.has(z))s.open=true;
  s.innerHTML=`<summary><span class="pzi">${ic}</span><span class="pzt">${t}${d?`<small>${d}</small>`:""}</span><span class="pzn">${L.length}</span></summary><div class="pzb"></div>`;
  const b=s.querySelector(".pzb");L.forEach(c=>{b.appendChild(c);selector(c)});
  s.addEventListener("toggle",()=>{const a=abiertas();s.open?a.add(z):a.delete(z);guardaAb(a)});frag.appendChild(s)});
 pl.innerHTML="";pl.appendChild(frag);
 if(!document.getElementById("pzayuda")){const h=document.createElement("div");h.id="pzayuda";h.className="mu";
  h.textContent="Planos agrupados por zona de la PBB. Toca una zona para abrirla; mantén pulsado un plano y arrástralo para ordenarlo dentro de su zona."+(esAdmin()?" Cambia la zona de un documento con «📁 Zona».":"");pl.parentNode.insertBefore(h,pl)}}
function selector(c){if(!esAdmin()||c.querySelector(".pzsel"))return;const id=idDe(c);const w=document.createElement("label");w.className="pzsel";
 w.innerHTML=`<span>📁 Zona</span><select>${ZONAS.map(z=>`<option value="${z[0]}"${z[0]==zonaDe(id)?" selected":""}>${z[1]} ${z[2]}</option>`).join("")}</select>`;
 w.querySelector("select").onchange=async e=>{const z=e.target.value,k=clave(id);OVR[k]=z;
  try{const r=await sb.from("planos_zona").upsert({clave:k,zona:z,updated_at:new Date().toISOString()});if(r.error)throw r.error;if(typeof msg=="function")msg("📁 Movido a «"+ZI[z][2]+"»")}
  catch(er){if(typeof msg=="function")msg("No se pudo guardar la zona: "+(er.message||er))}
  const a=abiertas();a.add(z);guardaAb(a);const pl=document.getElementById("pl");if(pl){[...pl.querySelectorAll(".card")].forEach(x=>pl.appendChild(x));pl.querySelectorAll(".pzs").forEach(x=>x.remove());agrupa()}};
 const ref=c.querySelector('button[onclick^="delPdf("]');if(ref)ref.before(w);else c.appendChild(w)}
try{const o=window.vPlans;if(typeof o=="function")window.vPlans=async function(){if(!cargado)await carga();const r=await o.apply(this,arguments);try{agrupa()}catch(e){}return r}}catch(e){}
try{new MutationObserver(()=>{try{if(typeof view!="undefined"&&view=="plans"){const pl=document.getElementById("pl");if(pl&&[...pl.children].some(c=>c.classList.contains("card")&&idDe(c)))agrupa()}}catch(e){}}).observe(document.getElementById("app")||document.body,{childList:true,subtree:true})}catch(e){}
window.planosZona={ZONAS,zonaDe,zonaDef};
const st=document.createElement("style");st.textContent=`
#pl .pzs{margin:0 0 10px;border-radius:14px;background:var(--card,#fff);border:1.5px solid rgba(127,127,127,.3);overflow:hidden}
#pl .pzs>summary{list-style:none;display:flex;align-items:center;gap:10px;padding:12px 14px;cursor:pointer;font-weight:800;font-size:15px}
#pl .pzs>summary::-webkit-details-marker{display:none}#pl .pzs>summary::after{content:"▸";margin-left:6px;opacity:.6;transition:transform .2s}#pl .pzs[open]>summary::after{transform:rotate(90deg)}
#pl .pzi{font-size:22px;flex:none}#pl .pzt{flex:1;min-width:0}#pl .pzt small{display:block;font-weight:500;font-size:11.5px;opacity:.65;margin-top:2px}
#pl .pzn{flex:none;min-width:28px;text-align:center;font:800 13px/1 ui-monospace,Menlo,monospace;padding:6px 8px;border-radius:999px;background:#ff7a1a;color:#fff}
#pl .pzs[data-z=NC] .pzn{background:#9e9e9e}#pl .pzs[data-z=INF] .pzn{background:#607d8b}
#pl .pzb{padding:0 10px 4px}#pl .pzb>.card{margin:0 0 10px!important}
#pl .pzsel{display:flex;align-items:center;gap:8px;margin:8px 0 0!important;font-size:13px;font-weight:700}
#pl .pzsel select{flex:1;min-width:0;margin:0!important;padding:8px!important;font-size:14px!important;border-radius:10px!important}
#pzayuda{font-size:12px;margin:0 4px 8px;opacity:.8}`;document.head.appendChild(st);
})();
