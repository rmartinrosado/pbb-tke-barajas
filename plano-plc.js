/* v1035: avisa del resultado y se reintenta al abrir Planos.
   v1034: sube una sola vez a Planos (bucket "planos") el PDF «PLC armario eléctrico · vista de conjunto» (docs/PLC_armario_electrico_conjunto.pdf).
   Se hace con la sesión del usuario en cuanto hay sesión; si ya existe en la lista, no se vuelve a subir. */
(function(){const NOM="PLC_armario_electrico_conjunto.pdf",K="pbb_planoPLC1";let enCurso=false;
 async function sube(){if(enCurso)return;try{if(localStorage.getItem(K))return}catch(e){}
  if(typeof sb=="undefined")return;enCurso=true;
  try{const s=await sb.auth.getSession();if(!s.data||!s.data.session){enCurso=false;return}
   const r=await sb.storage.from("planos").list("",{limit:500});if(r.error){aviso("Plano PLC: no se pudo leer Planos · "+r.error.message);enCurso=false;return}
   if(r.data.some(x=>x.name.endsWith("_"+NOM))){try{localStorage.setItem(K,"1")}catch(e){}enCurso=false;return}
   const f=await fetch("docs/"+NOM+"?v=1035",{cache:"no-store"});if(!f.ok){aviso("Plano PLC: no se pudo descargar ("+f.status+")");enCurso=false;return}
   const b=await f.blob();
   const u=await sb.storage.from("planos").upload(Date.now()+"_"+NOM,new Blob([b],{type:"application/pdf"}),{contentType:"application/pdf"});
   if(u.error)aviso("Plano PLC: no se pudo subir · "+u.error.message);
   if(!u.error){try{localStorage.setItem(K,"1")}catch(e){}aviso("✅ Plano «PLC armario eléctrico · vista de conjunto» subido a Planos");
    try{if(typeof gLista=="function"&&window.gListaCache)window.gListaCache=null}catch(e){}
    try{if(document.getElementById("pl")&&typeof vPlans=="function")vPlans()}catch(e){}}
  }catch(e){aviso("Plano PLC: error · "+(e&&e.message||e))}enCurso=false}
 function aviso(t){try{if(typeof msg=="function")msg(t);else console.log(t)}catch(e){}}
 setTimeout(sube,3000);setInterval(sube,30000);
 try{const o=window.vPlans;if(typeof o=="function")window.vPlans=function(){sube();return o.apply(this,arguments)}}catch(e){}
})();
