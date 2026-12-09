/* ===== v1208: al pulsar «✅ ACEPTAR Y ANALIZAR» en el SOS, el agente se prepara en SEGUNDO PLANO con lo introducido
   (posición, alarmas, componente y síntomas) y deja abierto el hilo de la OT con su primera respuesta.
   «💬 Seguir con el agente» muestra ese hilo (i.agHilo), sin volver a preguntar. ===== */
(function(){
 window.__agPrep=window.__agPrep||{};
 const PREG="Analiza esta OT recién abierta con la información introducida en el SOS (posición, alarmas, componente y síntomas en campo): causas posibles ordenadas y la primera comprobación concreta (instrumento, puntos de medida, condición de máquina y valor esperado). Solo si la OT tiene un elemento activado que bloquea la PBB (final de carrera, sensor de seguridad, freno…) y hay que sacarla, da primero el puente provisional validado de la PWA; si no (cámaras, iluminación, red…), no hables de puentes.";/* v1252 */
 const listaInc=()=>typeof inc!="undefined"&&Array.isArray(inc)?inc:[];
 const puede=()=>(typeof admin!="undefined"&&admin)||(typeof tecnico!="undefined"&&tecnico);
 /* v1210: aviso de chat preparado · el globo del agente parpadea y suenan pitidos (el audio se desbloquea con el toque de «Aceptar y analizar») */
 let AC=null;const audio=()=>{try{if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(C)AC=new C()}if(AC&&AC.state==="suspended")AC.resume()}catch(_){}return AC};
 const pita=()=>{const a=audio();if(!a)return;try{[0,0.22,0.44].forEach((t,k)=>{const o=a.createOscillator(),g=a.createGain();o.type="sine";o.frequency.value=k==2?1320:990;
   g.gain.setValueAtTime(0.0001,a.currentTime+t);g.gain.exponentialRampToValueAtTime(0.35,a.currentTime+t+0.02);g.gain.exponentialRampToValueAtTime(0.0001,a.currentTime+t+0.16);
   o.connect(g);g.connect(a.destination);o.start(a.currentTime+t);o.stop(a.currentTime+t+0.18)})}catch(_){} try{navigator.vibrate&&navigator.vibrate([120,80,120,80,200])}catch(_){}};
 const st=document.createElement("style");st.textContent=`@keyframes agListo{0%,100%{transform:scale(1);filter:drop-shadow(0 0 1px #0009)}50%{transform:scale(1.25);filter:drop-shadow(0 0 10px #22c55e) drop-shadow(0 0 4px #fff)}}
 #pbb-agent-launch.aglisto .agchat{animation:agListo .7s ease-in-out infinite!important}
 #pbb-agent-launch.aglisto::after{content:"1";position:absolute;top:-6px;right:-2px;min-width:18px;height:18px;border-radius:9px;background:#22c55e;color:#fff;font:800 11px/18px system-ui;text-align:center;box-shadow:0 0 0 2px #fff;writing-mode:horizontal-tb!important;transform:none!important}`;
 document.head.appendChild(st);
 const avisaListo=()=>{const l=document.getElementById("pbb-agent-launch");if(l)l.classList.add("aglisto");pita()};
 document.addEventListener("click",e=>{const l=document.getElementById("pbb-agent-launch");if(!l||!l.classList.contains("aglisto"))return;
  if(e.target.closest&&(e.target.closest("#pbb-agent-launch")||e.target.closest(".agSig")))l.classList.remove("aglisto")},true);
 window.pbbAgenteAvisoListo=avisaListo;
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
   if(ok){window.__agListoOT=id;avisaListo();
    /* con el chat del agente ya abierto, la conversación de la OT sale en ese momento */
    const pn=document.getElementById("pbb-agent-panel");if(pn&&pn.classList.contains("open")&&typeof window.pbbAgenteOT=="function"){window.__agListoOT=null;
     const l=document.getElementById("pbb-agent-launch");if(l)l.classList.remove("aglisto");window.pbbAgenteOT(id)}} /* v1216: al tocar ✦ AGENTE se abre directamente esta conversación */
   try{if(typeof aviso=="function")aviso(ok?`💬 Agente preparado · PBB ${x.pos||""}: pulsa ✦ AGENTE para ver su primera respuesta`:"💬 El agente no se pudo preparar ahora; se preparará al pulsar «Seguir con el agente»")}catch(_){}
  })().finally(()=>{delete window.__agPrep[id]});
  window.__agPrep[id]=p;return p};
 /* engancha «Aceptar y analizar» */
 const eng=()=>{const f=window.sosGuardaAnaliza;if(typeof f!="function"||f.__agPrep)return false;
  const w=function(){audio();const antes=window.__sosOT;const r=f.apply(this,arguments);
   setTimeout(()=>{const id=window.__sosOT;if(id)window.pbbAgentePrepara(id)/* v1235: también si el SOS completa la OT ya registrada */},1500);return r};
  w.__agPrep=true;window.sosGuardaAnaliza=w;return true};
 if(!eng()){let k=0;const t=setInterval(()=>{if(eng()||++k>40)clearInterval(t)},500)}
})();
