/* Agente Supervisor PBB v1 — interfaz aislada. El servidor valida sesión y rol. */
(() => {
  if (window.__pbbAgenteLoaded) return;
  window.__pbbAgenteLoaded = true;
  const css = `
  #pbb-agent-launch{position:fixed;right:16px;bottom:calc(82px + env(safe-area-inset-bottom));z-index:9998;border:0;border-radius:28px;padding:12px 16px;background:linear-gradient(120deg,#7a12b5,#f0700a);color:#fff;font-weight:700;box-shadow:0 4px 18px #0005}
  #pbb-agent-panel{position:fixed;inset:auto 10px calc(72px + env(safe-area-inset-bottom)) 10px;height:min(72vh,680px);z-index:9999;background:var(--card,#fff);color:var(--tx,#222);border:1px solid var(--bd,#ccc);border-radius:16px;box-shadow:0 8px 32px #0006;display:none;flex-direction:column;overflow:hidden}
  #pbb-agent-panel.open{display:flex}#pbb-agent-head{padding:12px;background:linear-gradient(110deg,#7a12b5,#f0700a);color:white;display:flex;justify-content:space-between;align-items:center;font-weight:700}
  #pbb-agent-log{padding:12px;overflow:auto;flex:1;display:flex;flex-direction:column;gap:9px}
  .pbb-agent-msg{padding:10px 12px;border-radius:12px;white-space:pre-wrap;overflow-wrap:anywhere;max-width:92%;font-size:14px}
  .pbb-agent-user{align-self:flex-end;background:#e8dcf5;color:#21152c}.pbb-agent-ai{align-self:flex-start;background:var(--bg,#f3f3f3);border:1px solid var(--bd,#ddd)}
  #pbb-agent-form{display:flex;gap:8px;padding:10px;border-top:1px solid var(--bd,#ddd)}
  #pbb-agent-input{flex:1;min-width:0;max-height:110px;resize:vertical}#pbb-agent-send{border:0;border-radius:10px;background:#7a12b5;color:white;padding:0 16px;font-weight:700}
  #pbb-agent-close{background:transparent;border:0;color:white;font-size:22px}
  `;
  function addStyle(){if(document.getElementById("pbb-agent-style"))return;const s=document.createElement("style");s.id="pbb-agent-style";s.textContent=css;document.head.appendChild(s)}
  function addUI(){
    if(document.getElementById("pbb-agent-launch"))return;
    addStyle();
    const launch=document.createElement("button");launch.id="pbb-agent-launch";launch.type="button";launch.textContent="✦ Agente PBB";
    const panel=document.createElement("section");panel.id="pbb-agent-panel";panel.setAttribute("aria-label","Agente Supervisor PBB");
    panel.innerHTML='<div id="pbb-agent-head"><span>AGENTE SUPERVISOR · PBB</span><button id="pbb-agent-close" aria-label="Cerrar">×</button></div><div id="pbb-agent-log"><div class="pbb-agent-msg pbb-agent-ai">Asistente técnico. Cada OT se trata como un caso independiente. No tengo acceso automático a los planos en esta primera versión: adjunta o identifica la documentación aplicable.</div></div><form id="pbb-agent-form"><textarea id="pbb-agent-input" rows="2" placeholder="Describe la OT, síntomas y mediciones…" required></textarea><button id="pbb-agent-send" type="submit">Enviar</button></form>';
    document.body.append(launch,panel);
    const log=panel.querySelector("#pbb-agent-log"), form=panel.querySelector("#pbb-agent-form"), input=panel.querySelector("#pbb-agent-input"), send=panel.querySelector("#pbb-agent-send");
    let threadId=null;
    launch.onclick=()=>panel.classList.toggle("open");
    panel.querySelector("#pbb-agent-close").onclick=()=>panel.classList.remove("open");
    const add=(text,who)=>{const d=document.createElement("div");d.className="pbb-agent-msg "+(who==="user"?"pbb-agent-user":"pbb-agent-ai");d.textContent=text;log.appendChild(d);log.scrollTop=log.scrollHeight;return d;};
    async function readableError(err){
      const ctx=err?.context;
      if(ctx && typeof ctx.clone==="function"){
        try{
          const payload=await ctx.clone().json();
          const detail=payload?.detail||payload?.error;
          if(detail)return String(detail);
        }catch(_){}
      }
      return err?.message||String(err);
    }
    form.addEventListener("submit",async e=>{
      e.preventDefault();const message=input.value.trim();if(!message||send.disabled)return;
      input.blur();
      input.value="";add(message,"user");send.disabled=true;send.textContent="…";
      const wait=add("Analizando…","assistant");
      try{
        const {data,error}=await sb.functions.invoke("agente-supervisor",{body:{message,thread_id:threadId}});
        if(error)throw error;
        if(data?.error)throw new Error(data.detail||data.error);
        threadId=data.thread_id;wait.textContent=data.answer||"Sin respuesta";
      }catch(err){
        wait.textContent="Error del agente: "+await readableError(err);
      }finally{send.disabled=false;send.textContent="Enviar";}
    });
  }
  async function boot(){
    try{
      if(typeof sb==="undefined"||!sb?.auth)return;
      const {data}=await sb.auth.getSession();
      if(data?.session)addUI();
      sb.auth.onAuthStateChange((_event,session)=>{if(session)addUI();else{document.getElementById("pbb-agent-launch")?.remove();document.getElementById("pbb-agent-panel")?.remove();}});
    }catch(e){console.warn("Agente PBB no iniciado",e);}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();