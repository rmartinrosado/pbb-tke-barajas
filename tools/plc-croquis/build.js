/* Genera croquis.html — croquis general del PLC (PBB TKE Barajas) desde modelo.json.
   Por módulo: bloque gráfico con pines (marcando UT) + tabla canal → borneros de paso → componente de campo. */
const fs=require("fs");
const DIR=__dirname;
const M=JSON.parse(fs.readFileSync(DIR+"/modelo.json","utf8"));

const ARMARIO=["E-A0","E-A1","E-A2","E-A3","E-A4","E-A5","E-A6","E-A7","E-A8","E-A9","E-A10"];
const PUPITRE=["P-A1","P-A2","P-A3","P-A4","P-A5","P-A6"];
const esc=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");

/* clase de color por tipo E/S */
function cls(e){return {ENT:"ent",ENTS:"ents",SAL:"sal",SALS:"sals",UT:"ut",GND:"gnd",OTRO:"otro"}[e]||"otro";}
function etiqTipo(e){return {ENT:"Entrada",ENTS:"Entrada seg.",SAL:"Salida",SALS:"Salida seg.",UT:"UT",GND:"GND",OTRO:"Analóg./sist."}[e]||e;}

/* etiqueta funcional del módulo según composición de canales */
function labMod(rows){
  const cnt={};rows.forEach(r=>{const p=(r.c||"").replace(/[0-9_].*$/,"")||(r.e==="UT"?"UT":r.e==="GND"?"GND":"AI");cnt[p]=(cnt[p]||0)+1;});
  const seg=rows.some(r=>r.e==="ENTS"||r.e==="SALS");
  const tiene=p=>cnt[p]>0;
  let t=[];
  if(tiene("DIN"))t.push("entradas digitales");
  if(tiene("DON"))t.push("salidas digitales");
  if(tiene("DIS"))t.push("entradas de seguridad");
  if(tiene("DOS"))t.push("salidas de seguridad");
  if(!t.length){
    if(rows.some(r=>r.e==="OTRO"&&/AI/.test(r.sig)))t.push("entradas analógicas");
    else t.push("sistema / alimentación");
  }
  return (seg?"🛡️ ":"")+t.join(" + ");
}

/* bloque gráfico (SVG) del módulo: fila de pines, borna arriba, terminal (k) abajo, UT remarcado */
function svgMod(mod,rows){
  const PW=40,PH=56,GAP=6,PADX=14,PADY=40,BW=18;
  const n=rows.length;
  const w=PADX*2+n*PW+(n-1)*GAP;
  const h=PADY+PH+34;
  const colFill={ent:"#dcfce7",ents:"#fef3c7",sal:"#dbeafe",sals:"#fde68a",ut:"#ffedd5",gnd:"#e5e7eb",otro:"#f1f5f9"};
  const colStroke={ent:"#16a34a",ents:"#d97706",sal:"#2563eb",sals:"#b45309",ut:"#ea580c",gnd:"#6b7280",otro:"#94a3b8"};
  let pins="";
  rows.forEach((r,i)=>{
    const x=PADX+i*(PW+GAP), c=cls(r.e);
    const isUT=r.e==="UT";
    pins+=`<g>
      <rect x="${x}" y="${PADY}" width="${PW}" height="${PH}" rx="4"
        fill="${colFill[c]}" stroke="${colStroke[c]}" stroke-width="${isUT?2.4:1.2}"${isUT?' stroke-dasharray="0"':''}/>
      <text x="${x+PW/2}" y="${PADY-6}" text-anchor="middle" class="svgB">${esc(r.b)}</text>
      <text x="${x+PW/2}" y="${PADY+PH/2-2}" text-anchor="middle" class="svgK ${isUT?'svgKut':''}">${esc(r.k||"—")}</text>
      <text x="${x+PW/2}" y="${PADY+PH/2+13}" text-anchor="middle" class="svgE">${etiqTipo(r.e)}</text>
    </g>`;
  });
  return `<svg class="mod" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <rect x="1" y="1" width="${w-2}" height="${h-2}" rx="8" fill="#fff" stroke="#0f172a" stroke-width="1.5"/>
    <text x="${PADX}" y="24" class="svgTit">${esc(mod)}</text>
    ${pins}
  </svg>`;
}

/* fila de tabla de un canal */
function filaTabla(r){
  const c=cls(r.e);
  const pasos=r.pasos&&r.pasos.length
    ? r.pasos.map(p=>`<span class="chip">${esc(p)}</span>`).join('<span class="arr">→</span>')
    : '<span class="dir">directo al PLC</span>';
  const campo=r.campo
    ? `<b>${esc(r.campo)}</b>${r.campoNom?` · ${esc(r.campoNom)}`:""}`
    : '<span class="na">—</span>';
  return `<tr class="r-${c}">
    <td class="cB">${esc(r.b)}</td>
    <td class="cK"><span class="kbadge k-${c}">${esc(r.k||"—")}</span></td>
    <td class="cE">${etiqTipo(r.e)}</td>
    <td class="cS">${esc(r.sig)||'<span class="na">(sin texto)</span>'}</td>
    <td class="cP">${pasos}</td>
    <td class="cC">${campo}</td>
    <td class="cH">${esc((r.hilos||[]).join(", "))}</td>
    <td class="cF">${esc(r.f)}</td>
  </tr>`;
}

function bloqueMod(mod){
  const rows=M[mod];if(!rows||!rows.length)return "";
  return `<section class="modblk">
    <h3>${esc(mod)} <span class="modlab">${labMod(rows)}</span> <span class="modn">${rows.length} canales</span></h3>
    <div class="svgwrap">${svgMod(mod,rows)}</div>
    <table class="det">
      <thead><tr>
        <th>Borna<br>PLC</th><th>Terminal<br>(UT/IN/OUT)</th><th>E/S</th><th>Señal</th>
        <th>Borneros de paso</th><th>Componente de campo</th><th>Hilos</th><th>Folio</th>
      </tr></thead>
      <tbody>${rows.map(filaTabla).join("")}</tbody>
    </table>
  </section>`;
}

const hoy=new Date().toLocaleDateString("es-ES",{day:"2-digit",month:"long",year:"numeric"});
let tot=0;Object.values(M).forEach(a=>tot+=a.length);

const html=`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">
<style>
@page{size:A4 landscape;margin:12mm 10mm 14mm;}
*{box-sizing:border-box;}
body{font-family:-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#0f172a;margin:0;font-size:9.5px;line-height:1.3;}
h1{font-size:20px;margin:0 0 2px;}
h2{font-size:14px;margin:18px 0 8px;padding:5px 10px;background:#0f172a;color:#fff;border-radius:6px;}
h3{font-size:12.5px;margin:0 0 6px;display:flex;align-items:baseline;gap:10px;}
.modlab{font-weight:600;color:#334155;font-size:10px;}
.modn{margin-left:auto;font-weight:600;color:#64748b;font-size:9px;}
.sub{color:#475569;font-size:10px;margin:0 0 10px;}
.cover{border:1px solid #cbd5e1;border-radius:10px;padding:14px 16px;margin-bottom:12px;background:#f8fafc;}
.leg{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:8px;}
.leg span{display:inline-flex;align-items:center;gap:5px;font-size:9.5px;}
.sw{width:14px;height:14px;border-radius:3px;border:1.4px solid #999;display:inline-block;}
.key{margin-top:10px;font-size:9.5px;color:#334155;}
.key b{color:#0f172a;}
.modblk{margin:0 0 14px;page-break-inside:avoid;}
.svgwrap{overflow:hidden;margin-bottom:6px;}
svg.mod{max-width:100%;height:auto;}
.svgTit{font-size:13px;font-weight:700;fill:#0f172a;}
.svgB{font-size:10px;font-weight:700;fill:#0f172a;}
.svgK{font-size:9px;font-weight:700;fill:#0f172a;}
.svgKut{fill:#c2410c;}
.svgE{font-size:6.5px;fill:#64748b;}
table.det{width:100%;border-collapse:collapse;margin-top:2px;}
.det th{background:#e2e8f0;border:1px solid #cbd5e1;padding:3px 5px;text-align:left;font-size:8.5px;vertical-align:bottom;}
.det td{border:1px solid #e2e8f0;padding:2.5px 5px;vertical-align:top;}
.cB{font-weight:700;white-space:nowrap;text-align:center;width:36px;}
.cK{white-space:nowrap;width:70px;}
.cE{white-space:nowrap;width:68px;color:#475569;}
.cS{min-width:150px;}
.cP{min-width:170px;}
.cC{min-width:150px;}
.cH{white-space:nowrap;color:#64748b;width:70px;}
.cF{text-align:center;color:#64748b;width:38px;}
.kbadge{display:inline-block;padding:1px 6px;border-radius:4px;font-weight:700;font-size:8.5px;border:1.2px solid;}
.k-ent{background:#dcfce7;border-color:#16a34a;color:#166534;}
.k-ents{background:#fef3c7;border-color:#d97706;color:#92400e;}
.k-sal{background:#dbeafe;border-color:#2563eb;color:#1e40af;}
.k-sals{background:#fde68a;border-color:#b45309;color:#92400e;}
.k-ut{background:#ffedd5;border-color:#ea580c;color:#c2410c;}
.k-gnd{background:#e5e7eb;border-color:#6b7280;color:#374151;}
.k-otro{background:#f1f5f9;border-color:#94a3b8;color:#475569;}
tr.r-ut td,tr.r-gnd td{background:#fafafa;color:#64748b;}
.chip{display:inline-block;background:#eef2ff;border:1px solid #c7d2fe;border-radius:4px;padding:0 5px;font-size:8.5px;white-space:nowrap;}
.arr{color:#94a3b8;margin:0 3px;font-weight:700;}
.dir{color:#94a3b8;font-style:italic;}
.na{color:#cbd5e1;}
.foot{margin-top:4px;color:#94a3b8;font-size:8px;text-align:center;}
</style></head><body>

<h1>Croquis general del PLC · PBB TKE Barajas</h1>
<p class="sub">UT / terminal de cada canal · entradas y salidas · bornas del PLC y borneros de paso hacia el campo. Esquema general rev. J (T87911031210). ${tot} canales · ${Object.keys(M).length} módulos · ${hoy}.</p>

<div class="cover">
  <b>Cómo leer cada canal:</b> <b>Borna PLC</b> (p.ej. <code>2.4</code>) → <b>Terminal</b> del módulo (<code>IN</code> entrada, <code>OUT</code> salida, <code>UT</code> alimentación/retorno del sensor de seguridad, <code>GND</code> 0&nbsp;V) → <b>Borneros de paso</b> (regletas <code>-X</code> intermedias) → <b>Componente de campo</b>.
  <div class="key">
    <b>UT</b> = terminal de prueba/alimentación del sensor en los módulos de seguridad (DIS). Cada canal de seguridad usa una entrada <code>IN0xS</code> y su <code>UTx</code> emparejada. Los pines UT van <b>remarcados</b> en el bloque y con insignia naranja en la tabla.<br>
    <b>Bornas del PLC</b> = columna «Borna PLC» + «Terminal». <b>Borneros de paso</b> = regletas <code>-X</code> (E-X51, IT-X51, E-X68, P-X92…) que enlazan el PLC con el elemento de campo.
  </div>
  <div class="leg">
    <span><i class="sw" style="background:#dcfce7;border-color:#16a34a"></i>Entrada digital (DIN)</span>
    <span><i class="sw" style="background:#dbeafe;border-color:#2563eb"></i>Salida digital (DON)</span>
    <span><i class="sw" style="background:#fef3c7;border-color:#d97706"></i>Entrada de seguridad (DIS)</span>
    <span><i class="sw" style="background:#fde68a;border-color:#b45309"></i>Salida de seguridad (DOS)</span>
    <span><i class="sw" style="background:#ffedd5;border-color:#ea580c"></i>UT (alim./retorno sensor)</span>
    <span><i class="sw" style="background:#e5e7eb;border-color:#6b7280"></i>GND / 0 V</span>
    <span><i class="sw" style="background:#f1f5f9;border-color:#94a3b8"></i>Analógica / sistema</span>
  </div>
</div>

<h2>Armario eléctrico · módulos E-A0 … E-A10</h2>
${ARMARIO.map(bloqueMod).join("")}

<h2>Pupitre · módulos P-A1 … P-A6</h2>
${PUPITRE.map(bloqueMod).join("")}

<p class="foot">PWA TKE MAINTENANCE · PBB TKE Barajas · datos del netlist CABLEADO (esquema general rev. J). Variante PBB 507 no incluida. Verificar siempre contra el plano antes de actuar.</p>
</body></html>`;

fs.writeFileSync(DIR+"/croquis.html",html);
console.log("croquis.html escrito ·",html.length,"bytes ·",tot,"canales");
