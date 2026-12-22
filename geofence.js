/* ===== v1362 (19/12/2026): GEOFENCING de las PBB =====================================================
   Detecta, CON LA APP ABIERTA (una PWA de iPhone no puede geolocalizar en segundo plano), en qué pasarela
   estás, a partir de las coordenadas que un admin fija en campo (tabla pbb_geo). Hace:
     1) Auto-sugerir la PBB/OT al entrar en su radio.
     2) Registrar entrada/salida (tabla pbb_presencia) → tiempos.
     3) Exigir presencia (GPS dentro del radio o QR reciente) para CERRAR la OT (aviso, no bloqueo duro).
     4) Avisar si SALES del radio con una OT abierta de esa pasarela.
   Histéresis: entras a ≤ radio, sales solo a ≥ radio_sal (el GPS en pista tiene ±10-20 m).
   API pública: window.pbbGeo
   Enganches: window.cerrar (puerta de cierre), window.pbbEscanear (el QR marca presencia).            ==== */
(function(){"use strict";
if(window.pbbGeo)return;

const P=s=>String(s==null?"":s).trim().toUpperCase();
const R=6371000;
function dist(aLat,aLng,bLat,bLng){const r=x=>x*Math.PI/180;const dLa=r(bLat-aLat),dLo=r(bLng-aLng);
 const s=Math.sin(dLa/2)**2+Math.cos(r(aLat))*Math.cos(r(bLat))*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(Math.min(1,s)))}

const GEO=new Map();   /* pos -> {lat,lng,radio,radio_sal} */
const QR=new Map();    /* pos -> ts del último escaneo QR */
const QR_MIN=10;       /* minutos que un QR cuenta como presencia */
let MP=null;           /* mi posición GPS {lat,lng,acc,ts} */
let ACTUAL=null;       /* PBB en la que estás ahora (dentro del radio) */
let entraTs=0, presId=null;
let watch=null, activo=false;

const sbCli=()=>{try{return sb}catch(e){return null}};
const incs=()=>{try{return Array.isArray(inc)?inc:[]}catch(e){return []}};
const userId=()=>{try{return (window.user&&user.id)||""}catch(e){return ""}};
const toast=t=>{try{if(typeof msg=="function")msg(t)}catch(e){}};
const geoDe=pos=>GEO.get(P(pos));

/* ---------- coordenadas (Supabase) ---------- */
async function carga(){const s=sbCli();if(!s)return;try{const r=await s.from("pbb_geo").select("*");
 GEO.clear();(r.data||[]).forEach(x=>GEO.set(P(x.pos),{lat:+x.lat,lng:+x.lng,radio:+x.radio||10,radio_sal:+x.radio_sal||20}));
 pintaInd()}catch(e){}}

/* ---------- presencia ---------- */
function presente(pos){pos=P(pos);const g=geoDe(pos);
 const q=QR.get(pos);if(q&&Date.now()-q<QR_MIN*6e4)return {ok:true,via:"QR"};
 if(g&&MP){const d=dist(MP.lat,MP.lng,g.lat,g.lng);return {ok:d<=g.radio,via:"GPS",d:Math.round(d)}}
 return {ok:null,via:null};               /* no se puede verificar (sin coords ni QR) */
}
function marcaQR(pos){pos=P(pos);if(!pos)return;QR.set(pos,Date.now());pintaInd()}

/* ---------- vigilancia GPS + entrar/salir con histéresis ---------- */
function onPos(p){MP={lat:p.coords.latitude,lng:p.coords.longitude,acc:p.coords.accuracy,ts:Date.now()};evalua();pintaInd()}
function onErr(){/* sin permiso o sin señal: se deja el indicador como «sin ubicación» */ pintaInd()}
function evalua(){
 if(!MP)return;
 if(ACTUAL){const g=geoDe(ACTUAL);if(g){const d=dist(MP.lat,MP.lng,g.lat,g.lng);
   if(d>g.radio_sal){const vieja=ACTUAL;ACTUAL=null;sale(vieja,Math.round(d))}else return}else ACTUAL=null}
 let mejor=null,md=1e12;
 GEO.forEach((g,pos)=>{const d=dist(MP.lat,MP.lng,g.lat,g.lng);if(d<=g.radio&&d<md){md=d;mejor=pos}});
 if(mejor&&mejor!==ACTUAL){ACTUAL=mejor;entra(mejor,Math.round(md))}
}
async function entra(pos,d){entraTs=Date.now();
 try{window.dispatchEvent(new CustomEvent("pbbgeo:enter",{detail:{pos,d}}))}catch(e){}
 toast("📍 Estás en la PBB "+pos+" ("+d+" m)");pintaInd();
 const s=sbCli();if(s){try{const r=await s.from("pbb_presencia").insert({pos,usuario:userId(),entra:new Date().toISOString()}).select("id");
   presId=(r.data&&r.data[0]&&r.data[0].id)||null}catch(e){}}
}
async function sale(pos,d){
 try{window.dispatchEvent(new CustomEvent("pbbgeo:exit",{detail:{pos,d}}))}catch(e){}
 const ab=incs().filter(x=>P(x.pos)==P(pos)&&x.estado=="abierta");
 if(ab.length)toast("⚠️ Has salido de la PBB "+pos+" con "+ab.length+" OT abierta"+(ab.length>1?"s":""));
 pintaInd();
 const s=sbCli();if(s&&presId){const id=presId;presId=null;const seg=entraTs?Math.round((Date.now()-entraTs)/1000):null;
   try{await s.from("pbb_presencia").update({sale:new Date().toISOString(),seg}).eq("id",id)}catch(e){}}
}

/* ---------- indicador flotante ---------- */
/* v1396: el indicador vive en la cabecera, centrado bajo el título (contenedor #hkgeo, lo crea el header).
   Si aún no hay cabecera (arranque u otra vista sin header), cae a un pill flotante abajo (.flot). */
function css(){if(document.getElementById("pbbGeoCss"))return;const st=document.createElement("style");st.id="pbbGeoCss";
 st.textContent=`#pbbGeoInd{display:none;align-items:center;gap:7px;max-width:76vw;margin:0 auto;
  padding:5px 12px;border-radius:999px;background:var(--card);border:1px solid var(--bd);box-shadow:0 1px 6px #0004;
  font:800 12px/1.15 inherit;color:var(--tx);-webkit-tap-highlight-color:transparent}
 #pbbGeoInd.on{display:inline-flex}
 #pbbGeoInd.flot{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(66px + env(safe-area-inset-bottom));z-index:9000;margin:0}
 #pbbGeoInd .gi{width:9px;height:9px;border-radius:50%;background:#9e9e9e;flex:none}
 #pbbGeoInd.en .gi{background:#22c55e;box-shadow:0 0 0 3px #22c55e33}
 #pbbGeoInd .gt{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`;
 document.head.appendChild(st)}
function pintaInd(){css();const host=document.getElementById("hkgeo")||document.body;
 let el=document.getElementById("pbbGeoInd");
 if(!GEO.size&&!activo){if(el)el.remove();return}/* sin posiciones ni activo: fuera (el hueco de la cabecera se oculta solo) */
 if(!el){el=document.createElement("button");el.id="pbbGeoInd";el.type="button";
  el.onclick=()=>{if(ACTUAL&&typeof window.pbbFicha=="function"){window.pbbFicha(ACTUAL);return}
   if(!activo)habilita();}}
 if(el.parentNode!==host)host.appendChild(el);/* recolocar si el header se reconstruyó o si ya hay cabecera */
 el.classList.toggle("flot",host===document.body);
 el.classList.add("on");el.classList.toggle("en",!!ACTUAL);
 let t;
 if(!activo)t="📍 Activar ubicación";
 else if(ACTUAL){const g=geoDe(ACTUAL),d=g&&MP?Math.round(dist(MP.lat,MP.lng,g.lat,g.lng)):null;t="En PBB "+ACTUAL+(d!=null?" · "+d+" m":"")}
 else if(MP)t="📍 Fuera de pasarela";
 else t="📍 Buscando señal…";
 el.innerHTML=`<span class="gi"></span><span class="gt">${t}</span>`;
}
window.pbbGeoPinta=pintaInd;

/* ---------- activar / parar la vigilancia ---------- */
function habilita(){
 if(!navigator.geolocation){toast("Este dispositivo no permite ubicación");return}
 activo=true;try{localStorage.setItem("pbbGeoOn","1")}catch(e){}
 arranca();pintaInd();
}
function arranca(){if(!activo||watch!=null||!navigator.geolocation)return;
 try{watch=navigator.geolocation.watchPosition(onPos,onErr,{enableHighAccuracy:true,maximumAge:10000,timeout:25000})}catch(e){watch=null}}
function para(){if(watch!=null){try{navigator.geolocation.clearWatch(watch)}catch(e){}watch=null}}

/* ---------- puerta de cierre: exige presencia (aviso, no bloqueo) ---------- */
function gateCierre(){const o=window.cerrar;if(typeof o!="function"||o.__geo)return;
 const f=function(id){try{
   const i=incs().find(x=>x.id==id);
   if(i&&i.estado=="abierta"){const pos=P(i.pos),g=geoDe(pos);
     if(g){const pr=presente(pos);
       if(pr.ok===false&&!confirm("📍 No pareces estar en la PBB "+pos+" (GPS a "+pr.d+" m y sin QR reciente).\n\n¿Cerrar la OT de todos modos?"))return;}
   }
 }catch(e){}
 return o.apply(this,arguments)};
 f.__geo=true;window.cerrar=f;try{cerrar=f}catch(_){}
}

/* ---------- el escaneo de QR marca presencia ---------- */
function gateQR(){const o=window.pbbEscanear;if(typeof o!="function"||o.__geo)return;
 const f=function(cb){return o.call(this,function(pos){try{if(pos)marcaQR(pos)}catch(e){}return cb&&cb(pos)})};
 f.__geo=true;window.pbbEscanear=f;
}

/* ---------- admin: fijar la ubicación de una PBB en campo ---------- */
function admin(){
 let ov=document.getElementById("pbbGeoAdm");if(ov)ov.remove();
 ov=document.createElement("div");ov.id="pbbGeoAdm";
 ov.style.cssText="position:fixed;inset:0;z-index:9500;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center";
 const sug=P((incs().find(x=>x.id==(window.gOT||""))||{}).pos||ACTUAL||"");
 const fila=p=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--bd)">
   <span><b>${p}</b> · ${GEO.get(p).radio}/${GEO.get(p).radio_sal} m</span>
   <button type="button" class="sec" data-del="${p}" style="padding:4px 10px">Borrar</button></div>`;
 ov.innerHTML=`<div style="background:var(--bg);width:100%;max-width:460px;border-radius:16px 16px 0 0;padding:16px;max-height:84vh;overflow:auto">
   <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
     <h3 style="margin:0">📍 Ubicación GPS de las PBB</h3><button type="button" class="sec" id="geoX" style="padding:4px 10px">✕</button></div>
   <div class="mu" style="font-size:12.5px;margin-bottom:10px">Ponte <b>físicamente en la pasarela</b> y pulsa «Fijar con mi GPS». Solo admin.</div>
   <label>Posición</label><input id="geoPos" value="${sug}" style="text-transform:uppercase">
   <div class="grid" style="grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">
     <div><label>Radio entrar (m)</label><input id="geoR" type="number" value="10"></div>
     <div><label>Radio salir (m)</label><input id="geoRs" type="number" value="20"></div></div>
   <button type="button" class="pri" id="geoFix" style="width:100%;margin-top:12px">📍 Fijar con mi GPS ahora</button>
   <div id="geoMsg" class="mu" style="font-size:12px;margin-top:8px"></div>
   <h4 style="margin:14px 0 2px">Fijadas (${GEO.size})</h4>
   <div id="geoList">${[...GEO.keys()].sort().map(fila).join("")||'<div class="mu">Ninguna todavía.</div>'}</div></div>`;
 document.body.appendChild(ov);
 const cerrarOv=()=>ov.remove();
 ov.addEventListener("click",e=>{if(e.target===ov)cerrarOv()});
 ov.querySelector("#geoX").onclick=cerrarOv;
 ov.querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{const p=b.dataset.del;const s=sbCli();if(!s)return;
   try{await s.from("pbb_geo").delete().eq("pos",p);GEO.delete(p);admin();pintaInd()}catch(e){ov.querySelector("#geoMsg").textContent="No se pudo borrar"}});
 ov.querySelector("#geoFix").onclick=()=>{const m=ov.querySelector("#geoMsg");const pos=P(ov.querySelector("#geoPos").value);
   if(!pos){m.textContent="Pon la posición";return}
   const radio=+ov.querySelector("#geoR").value||10,radio_sal=+ov.querySelector("#geoRs").value||20;
   m.textContent="Leyendo GPS…";
   navigator.geolocation.getCurrentPosition(async p=>{const lat=p.coords.latitude,lng=p.coords.longitude,s=sbCli();
     if(!s){m.textContent="Sin conexión";return}
     try{await s.from("pbb_geo").upsert({pos,lat,lng,radio,radio_sal,por:userId(),creado:new Date().toISOString()});
       GEO.set(pos,{lat,lng,radio,radio_sal});m.textContent="✓ Fijada "+pos+" (±"+Math.round(p.coords.accuracy)+" m). Precisión buena si es < "+radio+" m.";
       admin();pintaInd()}catch(e){m.textContent="No se pudo guardar (¿permiso admin?)"}
   },()=>{m.textContent="Sin señal GPS o permiso denegado"},{enableHighAccuracy:true,timeout:25000,maximumAge:0})};
}

/* ---------- arranque ---------- */
function ini(){
 if(!document.body)return setTimeout(ini,200);
 gateCierre();gateQR();
 try{if(typeof sb!="undefined")carga()}catch(e){}
 /* re-enganchar por si otro módulo redefine cerrar / pbbEscanear más tarde */
 setInterval(()=>{gateCierre();gateQR()},3000);
 /* ahorro de batería: solo vigila con la app a la vista */
 document.addEventListener("visibilitychange",()=>{if(document.hidden)para();else if(activo)arranca()});
 try{if(localStorage.getItem("pbbGeoOn")=="1")activo=true}catch(e){}
 if(activo)arranca();
 pintaInd();
}
ini();

window.pbbGeo={
 dist, presente, marcaQR, habilita, admin, recarga:carga,
 get actual(){return ACTUAL}, get activo(){return activo},
 /* para pruebas */
 _set:(pos,lat,lng,radio,radio_sal)=>{GEO.set(P(pos),{lat:+lat,lng:+lng,radio:+radio||10,radio_sal:+radio_sal||20})},
 _gps:(lat,lng)=>{MP={lat:+lat,lng:+lng,acc:5,ts:Date.now()};evalua();pintaInd()},
 _estado:()=>({actual:ACTUAL,mp:MP,geos:GEO.size})
};
try{window.pbbGeoFijar=admin}catch(e){}
})();
