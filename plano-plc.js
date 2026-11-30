/* ===== Plano «PLC armario eléctrico · vista de conjunto» en Planos (bucket "planos") =====
   v1034: sube docs/PLC_armario_electrico_conjunto.pdf con la sesión del usuario (técnico o admin).
   v1035: avisa del resultado y se reintenta al abrir Planos.
   v1037: el PDF se regenera con tools/plc-pdf/pdf.py cada vez que cambia un croquis de puentes (cableado rev. J, puentes-lista,
          puentePlanos). REV = fecha de esa versión del PDF: si la copia de Planos es más antigua se sube la nueva.
          En la lista de Planos solo se ve la copia más nueva; si entra un admin se borran las anteriores. ===== */
(function(){const NOM="PLC_armario_electrico_conjunto.pdf",REV="2026-11-30T10:37:00Z",V="1037",K="pbb_planoPLC_"+V;let enCurso=false;
 const fin=n=>typeof n=="string"&&n.endsWith("_"+NOM);
 const aviso=t=>{try{if(typeof msg=="function")msg(t);else console.log(t)}catch(e){}};
 /* solo la copia más nueva del plano del PLC en las listas de planos */
 try{const o=window.allPdf;if(typeof o=="function")window.allPdf=async function(){const l=await o.apply(this,arguments);
  const p=l.filter(x=>fin(x.id));if(p.length<2)return l;const nueva=p.map(x=>x.id).sort().pop();return l.filter(x=>!fin(x.id)||x.id==nueva)}}catch(e){}
 async function sube(){if(enCurso)return;try{if(localStorage.getItem(K))return}catch(e){}
  if(typeof sb=="undefined")return;enCurso=true;
  try{const s=await sb.auth.getSession();if(!s.data||!s.data.session){enCurso=false;return}
   const r=await sb.storage.from("planos").list("",{limit:500});if(r.error){enCurso=false;return}
   const cop=r.data.filter(x=>fin(x.name)).sort((a,b)=>a.name<b.name?-1:1);const ult=cop[cop.length-1];
   const alDia=ult&&new Date(ult.created_at||0)>=new Date(REV);
   if(!alDia){const f=await fetch("docs/"+NOM+"?v="+V,{cache:"no-store"});if(!f.ok){aviso("Plano PLC: no se pudo descargar ("+f.status+")");enCurso=false;return}
    const b=await f.blob();const u=await sb.storage.from("planos").upload(Date.now()+"_"+NOM,new Blob([b],{type:"application/pdf"}),{contentType:"application/pdf"});
    if(u.error){aviso("Plano PLC: no se pudo subir · "+u.error.message);enCurso=false;return}
    aviso("✅ Plano «PLC armario eléctrico · vista de conjunto» actualizado en Planos");
    try{if(typeof gDocs!="undefined")gDocs=null}catch(e){}}
   /* las copias viejas solo las puede borrar un admin */
   const viejas=(alDia?cop.slice(0,-1):cop).map(x=>x.name);
   if(viejas.length&&typeof rol!="undefined"&&rol=="admin"){try{await sb.storage.from("planos").remove(viejas)}catch(e){}}
   try{localStorage.setItem(K,"1")}catch(e){}
   try{if(document.getElementById("pl")&&typeof vPlans=="function")vPlans()}catch(e){}
  }catch(e){aviso("Plano PLC: error · "+(e&&e.message||e))}enCurso=false}
 setTimeout(sube,3000);setInterval(sube,30000);
 try{const o=window.vPlans;if(typeof o=="function")window.vPlans=function(){sube();return o.apply(this,arguments)}}catch(e){}
})();
