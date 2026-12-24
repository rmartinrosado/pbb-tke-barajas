global.window={};
require(process.cwd()+"/cableado.js");
const C=global.window.CABLEADO;
// nombre de componente de campo
let COMP={};
try{require(process.cwd()+"/comp-importar-datos.js");}catch(e){}
try{if(global.window.COMP_PLANOS)global.window.COMP_PLANOS.forEach(a=>COMP[a[0]]=a[1]);}catch(e){}
const nomDe=cod=>{const c=String(cod||"").split(" ")[0];return COMP[c]||"";};
const tnorm=t=>String(t||"").replace(/^\+/,"");
const tipoDe=(c,k)=>{
  const p=(c||"").replace(/[0-9_].*$/,"");
  if(p==="DIN")return{e:"ENT",t:"Entrada digital"};
  if(p==="DIS")return{e:"ENTS",t:"Entrada seguridad"};
  if(p==="DON")return{e:"SAL",t:"Salida digital"};
  if(p==="DOS")return{e:"SALS",t:"Salida seguridad"};
  if(/^E-A4/.test("")){}
  // sin prefijo: usar k
  if(/^UT/.test(k||""))return{e:"UT",t:"Alim./retorno sensor (UT)"};
  if(/^GND/.test(k||""))return{e:"GND",t:"GND / 0 V"};
  return{e:"OTRO",t:"Analógica / sistema"};
};
const ordB=b=>{const m=String(b).match(/(\d+)\.(\d+)/);return m?(+m[1])*10+(+m[2]):999;};
const out={};
Object.keys(C).forEach(key=>{
  const e=C[key];
  const nodes=Array.isArray(e.n)?e.n:[];
  // borneros de paso (k==="B") en orden, con polo
  const pasos=[];
  const campos=[];
  const seen=new Set();
  const walk=arr=>arr.forEach(x=>{
    if(!x)return;
    if(x.k==="J"&&Array.isArray(x.br)){x.br.forEach(b=>walk(b));return;}
    if(x.k==="B"){const lab=tnorm(x.t)+(x.p?(":"+x.p):"");if(!seen.has(lab)){seen.add(lab);pasos.push(lab);}}
    else if(x.k==="F"){const t=tnorm(x.t);if(t){campos.push(t+(x.p?" "+x.p:""));}}
    else if(x.k==="E"){const t=tnorm(x.t);if(t&&/^(?!E-K0|E-K0\.1)/.test(t)){} }
  });
  walk(nodes);
  // elemento de campo: primer F; si no hay, primer E (relé/contacto) que no sea común
  let campo="";
  if(campos.length)campo=campos[0];
  else{const fe=nodes.find(x=>x&&x.k==="E"&&tnorm(x.t));if(fe)campo=tnorm(fe.t)+(fe.ps&&fe.ps.length?(" "+fe.ps.join("-")):"");}
  // hilos
  const hil=new Set();
  const gh=arr=>arr.forEach(x=>{if(!x)return;if(x.k==="J"&&x.br){x.br.forEach(b=>gh(b));}(x.v||[]).forEach(w=>{if(w&&w.h)hil.add(w.h);});});
  gh(nodes);
  const ti=tipoDe(e.c,e.k);
  out[e.m]=out[e.m]||[];
  out[e.m].push({b:e.b,k:e.k||"",c:e.c||"",e:ti.e,tdesc:ti.t,sig:e.d||"",f:e.f,pasos:pasos,campo:campo,campoNom:nomDe(campo),hilos:[...hil]});
});
Object.keys(out).forEach(m=>out[m].sort((a,b)=>ordB(a.b)-ordB(b.b)));
require("fs").writeFileSync(process.cwd()+"/tools/plc-croquis/modelo.json",JSON.stringify(out,null,1));
let tot=0;Object.values(out).forEach(a=>tot+=a.length);
console.log("Módulos:",Object.keys(out).length,"· canales:",tot);
// muestra
["E-A2","E-A8","P-A6"].forEach(m=>{console.log("\n== "+m+" ==");out[m].slice(0,6).forEach(r=>console.log(`  ${r.b} [${r.k}] ${r.e} · ${r.sig} · pasos:[${r.pasos.join(" → ")}] · campo:${r.campo} · hilos:${r.hilos.join(",")} · f${r.f}`));});
