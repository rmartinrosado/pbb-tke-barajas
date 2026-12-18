/* ===== Documentos de la app que se mantienen solos en Planos (bucket "planos") =====
   v1034: sube docs/PLC_armario_electrico_conjunto.pdf con la sesión del usuario (técnico o admin).
   v1035: avisa del resultado y se reintenta al abrir Planos.
   v1037: el PDF se regenera con tools/plc-pdf/pdf.py cada vez que cambia un croquis de puentes. rev = fecha de esa versión:
          si la copia de Planos es más antigua se sube la nueva. En Planos solo se ve la copia más nueva; un admin borra las viejas.
   v1042: también «PLC del pupitre · vista de conjunto» (docs/PLC_pupitre_conjunto.pdf, tools/plc-pdf/pdf.py P).
   v1038: también «Revisiones en campo · pendientes» (docs/Revisiones_en_campo_pendientes.pdf, tools/plc-pdf/revisiones.py). ===== */
(function(){const V="1353",K="pbb_planosApp_"+V;let enCurso=false;
 const DOCS=[{nom:"PLC_armario_electrico_conjunto.pdf",rev:"2026-12-18T07:52:59Z",t:"PLC armario eléctrico · vista de conjunto"},
             {nom:"Revisiones_en_campo_pendientes.pdf",rev:"2026-12-18T07:52:59Z",t:"Revisiones en campo · pendientes"},
             {nom:"PLC_pupitre_conjunto.pdf",rev:"2026-12-18T07:52:59Z",t:"PLC del pupitre · vista de conjunto"},
             /* v1154: documento vivo · tools/plc-pdf/tensiones.py */
             {nom:"Tensiones_24V_0V_senales_de_mando.pdf",rev:"2026-12-06T14:53:11Z",t:"Tensiones 24 VDC / 0 VDC · fuente y señales de mando"},
             /* v1181: documento vivo · tools/plc-pdf/magelis_eventos.py (fuente: magelis-eventos.js) */
             {nom:"Advertencias_HMI_Magelis.pdf",rev:"2026-12-07T01:06:37Z",t:"Advertencias HMI Magelis · eventos fuera del manual RCS"},
             /* v1353: documento operativo TKE-AENA · tools/plc-pdf/flujo_comunicacion.py (NO se indexa al RAG del agente: es circuito de comunicación, no diagnóstico técnico) */
             {nom:"Flujo_comunicacion_incidencias.pdf",rev:"2026-12-18T11:21:48Z",t:"Flujo de comunicación de incidencias (TKE-AENA) · comunicación y cierre de OT"}];
 const es=(n,d)=>typeof n=="string"&&n.endsWith("_"+d.nom),deQuien=n=>DOCS.find(d=>es(n,d));
 const aviso=t=>{try{if(typeof msg=="function")msg(t);else console.log(t)}catch(e){}};
 /* solo la copia más nueva de cada documento en las listas de planos */
 try{const o=window.allPdf;if(typeof o=="function")window.allPdf=async function(){const l=await o.apply(this,arguments);
  const nueva={};l.forEach(x=>{const d=deQuien(x.id);if(d&&(!nueva[d.nom]||x.id>nueva[d.nom]))nueva[d.nom]=x.id});
  return l.filter(x=>{const d=deQuien(x.id);return !d||x.id==nueva[d.nom]})}}catch(e){}
 async function sube(){if(enCurso)return;try{if(localStorage.getItem(K))return}catch(e){}
  if(typeof sb=="undefined")return;enCurso=true;
  try{const s=await sb.auth.getSession();if(!s.data||!s.data.session){enCurso=false;return}
   const r=await sb.storage.from("planos").list("",{limit:500});if(r.error){enCurso=false;return}
   let ok=true,algo=false;const viejas=[];
   for(const d of DOCS){const cop=r.data.filter(x=>es(x.name,d)).sort((a,b)=>a.name<b.name?-1:1);const ult=cop[cop.length-1];
    const alDia=ult&&new Date(ult.created_at||0)>=new Date(d.rev);
    if(!alDia){const f=await fetch("docs/"+d.nom+"?v="+V,{cache:"no-store"});if(!f.ok){aviso(d.t+": no se pudo descargar ("+f.status+")");ok=false;continue}
     const b=await f.blob();const u=await sb.storage.from("planos").upload(Date.now()+"_"+d.nom,new Blob([b],{type:"application/pdf"}),{contentType:"application/pdf"});
     if(u.error){aviso(d.t+": no se pudo subir · "+u.error.message);ok=false;continue}
     aviso("✅ «"+d.t+"» actualizado en Planos");algo=true}
    viejas.push(...(alDia?cop.slice(0,-1):cop).map(x=>x.name))}
   /* las copias viejas solo las puede borrar un admin */
   if(viejas.length&&typeof rol!="undefined"&&rol=="admin"){try{await sb.storage.from("planos").remove(viejas)}catch(e){}}
   if(algo){try{if(typeof gDocs!="undefined")gDocs=null}catch(e){}}
   if(ok){try{localStorage.setItem(K,"1")}catch(e){}}
   if(algo){try{if(document.getElementById("pl")&&typeof vPlans=="function")vPlans()}catch(e){}}
  }catch(e){console.log("Planos app:",e)}enCurso=false}
 setTimeout(sube,3000);setInterval(sube,30000);
 try{const o=window.vPlans;if(typeof o=="function")window.vPlans=function(){sube();return o.apply(this,arguments)}}catch(e){}
})();
