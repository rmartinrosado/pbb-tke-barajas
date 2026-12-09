/* v1183 · HISTÓRICO OT
   · Cada OT cerrada se copia en el servidor (tabla ot_historico) al guardarse y justo antes de borrarse (disparador en
     «incidencias»): aunque se elimine de la lista de Seguimiento, queda en el histórico.
   · Gestión › «Histórico OT»: buscar por nº de OT (o PBB / texto) y ver la OT en ventana emergente.
   · Editar campos: solo en modo Administrador (función editar_ot_historico, comprobada también en el servidor). */
(function(){"use strict";
if(window.__histOT)return;window.__histOT=1;
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const esAdmin=()=>{try{return !!admin}catch(_){return false}};
const avisa=t=>{try{msg(t)}catch(_){alert(t)}};
const fdia=f=>/^\d{4}-\d{2}-\d{2}/.test(String(f||""))?String(f).slice(0,10).split("-").reverse().join("/"):String(f||"");
const CAMPOS=[["pos","Posición PBB"],["tipo","Tipo"],["orden","Nº OT"],["fecha","Fecha (AAAA-MM-DD)"],["turno","Turno"],["tecnico","Técnicos"],["rep","Reportado por"],
 ["hIni","Hora inicio"],["hLle","Hora llegada"],["hCie","Hora cierre"],["alMag","Alarma Magelis"],["desc","Descripción",1],["def","Definición",1],["com","Comentario",1],["obs","Observaciones",1],["act","Actuación",1]];

const st=document.createElement("style");
st.textContent=`#histOv{position:fixed;inset:0;z-index:2147482400;background:#000a;display:flex;align-items:flex-end;justify-content:center}
#histOv .hc{background:var(--card,#fff);color:var(--tx,#222);width:100%;max-width:640px;max-height:90vh;overflow:auto;border-radius:16px 16px 0 0;padding:14px 14px calc(16px + env(safe-area-inset-bottom,0px));box-shadow:0 -6px 30px #0006}
#histOv h3{margin:0 0 8px;font-size:18px}#histOv .hq{display:flex;gap:8px;margin-bottom:8px}#histOv .hq input{flex:1;font-size:16px;padding:10px;border-radius:10px}
#histOv .hr{display:grid;grid-template-columns:auto auto 1fr;gap:2px 10px;align-items:center;padding:9px 10px;margin:6px 0;border:1px solid var(--bd,#ccc);border-radius:10px;cursor:pointer}
#histOv .hr b{font-size:16px}#histOv .hr .hd{grid-column:1/-1;font-size:13px;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#histOv .hr .hn{font:700 13px ui-monospace,monospace;background:#0001;border-radius:6px;padding:1px 6px}
#histOv .hf{margin:6px 0}#histOv .hf small{display:block;font-weight:700;opacity:.7;font-size:11px;text-transform:uppercase;letter-spacing:.5px}
#histOv .hf div{white-space:pre-wrap;font-size:14px}#histOv .hf input,#histOv .hf textarea{width:100%;font-size:15px;padding:8px;border-radius:8px;box-sizing:border-box}
#histOv .hb{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}#histOv .hb button{flex:1 1 40%;min-height:44px;border-radius:10px;font-weight:700}
#histOv .hok{background:#2e7d32;color:#fff;border:0}#histOv .hed{background:#1565c0;color:#fff;border:0}#histOv .htag{font-size:12px;padding:6px 8px;border-radius:8px;background:#fff4e5;color:#7a4300;margin:6px 0}`;
document.head.appendChild(st);
function ov(html){cierra();const o=document.createElement("div");o.id="histOv";o.innerHTML=`<div class="hc">${html}</div>`;
 o.addEventListener("click",e=>{if(e.target===o)cierra()});document.body.appendChild(o);return o}
function cierra(){document.getElementById("histOv")?.remove()}
window.histCierra=cierra;

let ULT=[];
async function busca(q){
 if(typeof sb=="undefined")return{error:"sin conexión"};
 q=String(q||"").trim();let r;
 const S=window.histFuente||sb;let qq=S.from("ot_historico").select("id,orden,pos,fecha,tipo,datos,editado_admin").order("fecha",{ascending:false}).order("archivado_at",{ascending:false}).limit(60);
 if(/^\d{4,}$/.test(q))qq=qq.ilike("orden","%"+q+"%");
 else if(/^\d{3}$/.test(q))qq=qq.eq("pos",q);
 else if(q){const t=q.replace(/[,()*%]/g," ");qq=qq.or(`orden.ilike.*${t}*,datos->>desc.ilike.*${t}*`)}
 r=await qq;return r}
window.histPanel=async function(q){
 ov(`<div class="row" style="display:flex;align-items:center"><h3 style="margin:0">🗂️ Histórico OT</h3><button class="sec" onclick="histCierra()" style="width:auto;margin-left:auto;padding:4px 12px">✕</button></div>
  <div class="mu" style="margin:4px 0 8px">OT cerradas guardadas. Busca por nº de OT, por PBB (3 cifras) o por texto.</div>
  <div class="hq"><input id="histQ" inputmode="search" placeholder="Nº de OT…" value="${E(q||"")}" enterkeyhint="search"><button class="pri" style="width:auto" onclick="histPanel(document.getElementById('histQ').value)">Buscar</button></div>
  <div id="histL"><div class="mu">Buscando…</div></div>`);
 const inp=document.getElementById("histQ");inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();histPanel(inp.value)}});
 const r=await busca(q);const L=document.getElementById("histL");if(!L)return;
 if(r.error){L.innerHTML=`<div class="mu">No se pudo consultar el histórico: ${E(r.error.message||r.error)}</div>`;return}
 ULT=r.data||[];
 L.innerHTML=ULT.length?ULT.map((x,k)=>`<div class="hr" onclick="histVer(${k})"><b>${E(x.pos||"")}</b><span class="hn">${E(x.orden||"s/n")}</span><span style="text-align:right">${E(x.tipo||"")} · ${E(fdia(x.fecha))}${x.editado_admin?" · ✎":""}</span><div class="hd">${E((x.datos&&x.datos.desc)||"")}</div></div>`).join("")
  :`<div class="mu">${q?"Ninguna OT coincide con «"+E(q)+"».":"El histórico está vacío."}</div>`;
};
function vista(x,edita){const d=x.datos||{};
 const f=CAMPOS.map(([k,t,area])=>{const v=d[k]==null?"":String(d[k]);
  if(edita)return `<div class="hf"><small>${t}</small>${area?`<textarea data-k="${k}" rows="${Math.min(8,Math.max(2,Math.ceil(v.length/40)))}">${E(v)}</textarea>`:`<input data-k="${k}" value="${E(v)}">`}</div>`;
  return v.trim()?`<div class="hf"><small>${k==="fecha"?"Fecha":t}</small><div>${E(k==="fecha"?fdia(v):v)}</div></div>`:""}).join("");
 /* v1243: foto de la Magelis guardada con la OT (almacén privado «historico», carpeta fotos-actuaciones) */
 const FM=!edita&&window.fotosMagDe?window.fotosMagDe(d):[];const fm=FM.length?`<div class="hf"><small>📷 Foto${FM.length>1?"s":""} Magelis</small><div class="hfmagg">${FM.map(v=>window.fotoMagHTML(v,"hfmag")).join("")}</div></div>`:"";
 const ia=d.resClaude&&d.resClaude.txt?`<details class="hf"><summary><b>Diagnóstico IA guardado</b></summary><div>${E(d.resClaude.txt)}</div></details>`:"";
 return `<div class="row" style="display:flex;align-items:center"><h3 style="margin:0">OT ${E(d.orden||"s/n")} · PBB ${E(d.pos||"")}</h3><button class="sec" onclick="histCierra()" style="width:auto;margin-left:auto;padding:4px 12px">✕</button></div>
  ${d.recuperada?`<div class="htag">${E(d.recuperada)}</div>`:""}${x.editado_admin?`<div class="htag">✎ Corregida por el administrador</div>`:""}
  ${f}${fm}${edita?"":ia}
  <div class="hb">${edita?`<button class="hok" onclick="histGuarda()">Guardar cambios</button><button class="sec" onclick="histVer(${ULT.indexOf(x)})">Cancelar</button>`
   :`${esAdmin()?`<button class="hed" onclick="histEdita()">✎ Editar (admin)</button>`:""}<button class="sec" onclick="histPanel(document.getElementById('histQ')?document.getElementById('histQ').value:'')">‹ Volver a la lista</button>`}</div>`}
let ACT=null;
window.histVer=k=>{const x=ULT[k];if(!x)return;ACT=x;const o=ov(vista(x,false));o.dataset.q="";};
window.histEdita=()=>{if(!esAdmin()){avisa("Solo el administrador puede editar el histórico");return}if(!ACT)return;ov(vista(ACT,true))};
window.histGuarda=async()=>{if(!esAdmin()||!ACT)return;
 const d=Object.assign({},ACT.datos||{});document.querySelectorAll("#histOv [data-k]").forEach(el=>{d[el.dataset.k]=el.value});
 if(d.fecha&&!/^\d{4}-\d{2}-\d{2}$/.test(d.fecha)){avisa("La fecha debe ir como AAAA-MM-DD");return}
 const r=await (window.histFuente||sb).rpc("editar_ot_historico",{p_id:ACT.id,p_datos:d});
 if(r.error){avisa("No se pudo guardar: "+r.error.message);return}
 ACT.datos=d;ACT.editado_admin=true;ACT.orden=d.orden;ACT.pos=d.pos;ACT.tipo=d.tipo;ACT.fecha=d.fecha;
 /* si la OT sigue en la lista de la app, se corrige también allí */
 try{const i=(inc||[]).find(z=>String(z.id)===String(ACT.id));if(i){Object.assign(i,d);i.id=ACT.id;sv("pbb_inc",inc);try{render()}catch(_){}}}catch(_){}
 avisa("✅ OT "+(d.orden||"")+" corregida en el histórico");histVer(ULT.indexOf(ACT))};

/* Gestión: caja «Histórico OT» */
function engancha(){const o=window.gestionMenu;if(typeof o!=="function"||o.__hist)return false;
 const f=function(){const r=o.apply(this,arguments);try{const g=document.getElementById("gesm");if(g&&!g.querySelector(".histbtn")){
  const h=document.createElement("h4");h.textContent="Histórico";
  const b=document.createElement("button");b.type="button";b.className="histbtn";
  b.innerHTML="<i>🗂️</i><span>Histórico OT<small>Buscar OT cerradas por número</small></span>";
  b.onclick=()=>{try{closeSheet()}catch(_){}setTimeout(()=>histPanel(""),60)};
  g.insertBefore(b,g.firstChild);g.insertBefore(h,b)}}catch(_){}return r};f.__hist=1;window.gestionMenu=f;return true}
if(!engancha()){let n=0;const t=setInterval(()=>{if(engancha()||++n>40)clearInterval(t)},500)}
})();
