/* ===== v1208: al pulsar «✅ ACEPTAR Y ANALIZAR» en el SOS, el agente se prepara en SEGUNDO PLANO con lo introducido
   (posición, alarmas, componente y síntomas) y deja abierto el hilo de la OT con su primera respuesta.
   «💬 Seguir con el agente» muestra ese hilo (i.agHilo), sin volver a preguntar. ===== */
(function(){
 window.__agPrep=window.__agPrep||{};
 const PREG="Analiza esta OT recién abierta con la información introducida en el SOS (posición, alarmas, componente y síntomas en campo): causas posibles ordenadas y la primera comprobación concreta (instrumento, puntos de medida, condición de máquina y valor esperado). Si hay un elemento activado y hay que sacar la PBB, da primero el puente provisional validado de la PWA.";
 const listaInc=()=>typeof inc!="undefined"&&Array.isArray(inc)?inc:[];
 const puede=()=>(typeof admin!="undefined"&&admin)||(typeof tecnico!="undefined"&&tecnico);
 window.pbbAgentePrepara=function(id){
  if(window.__agPrep[id])return window.__agPrep[id];
  const i=listaInc().find(x=>x.id==id);if(!i||i.agHilo||!puede()||typeof sb=="undefined")return Promise.resolve();
  const p=(async()=>{
   try{i.agPrep="preparando";sv("pbb_inc",inc)}catch(_){}
   let ok=false;
   for(let n=0;n<2&&!ok;n++){
    try{const ctx=typeof window.pbbCtxOT=="function"?window.pbbCtxOT(i):"PBB "+i.pos+"\n"+(i.desc||"");
     const {data,error}=await sb.functions.invoke("agente-supervisor",{body:{message:PREG,context:ctx,preparar:true}});
     if(!error&&data&&data.thread_id&&!data.error){const x=listaInc().find(z=>z.id==id)||i;x.agHilo=data.thread_id;x.agPrep="listo";
      try{localStorage.setItem("pbb_aghilo_"+id,data.thread_id)}catch(_){}ok=true}
    }catch(_){}
    if(!ok&&n===0)await new Promise(r=>setTimeout(r,8000));
   }
   const x=listaInc().find(z=>z.id==id)||i;if(!ok)x.agPrep="error";
   try{sv("pbb_inc",inc)}catch(_){}try{if(typeof render=="function")render()}catch(_){}
   try{if(typeof aviso=="function")aviso(ok?`💬 Agente preparado · PBB ${x.pos||""}: pulsa «Seguir con el agente» para ver su primera respuesta`:"💬 El agente no se pudo preparar ahora; se preparará al pulsar «Seguir con el agente»")}catch(_){}
  })().finally(()=>{delete window.__agPrep[id]});
  window.__agPrep[id]=p;return p};
 /* engancha «Aceptar y analizar» */
 const eng=()=>{const f=window.sosGuardaAnaliza;if(typeof f!="function"||f.__agPrep)return false;
  const w=function(){const antes=window.__sosOT;const r=f.apply(this,arguments);
   setTimeout(()=>{const id=window.__sosOT;if(id&&id!==antes)window.pbbAgentePrepara(id)},1500);return r};
  w.__agPrep=true;window.sosGuardaAnaliza=w;return true};
 if(!eng()){let k=0;const t=setInterval(()=>{if(eng()||++k>40)clearInterval(t)},500)}
})();
