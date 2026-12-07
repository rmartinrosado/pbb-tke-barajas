/* ===== v1205: valoración de la resolución IA de cada OT · 👍 útil · 👎 no útil · ❓ a la espera de otra resolución.
   Se guarda en la OT (i.iaVoto) y en Supabase (ia_valoracion); la fuente verificada del agente la recoge para aprender. ===== */
(function(){
 const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const V={util:["👍","Útil","Ha sido útil"],no_util:["👎","No útil","No ha sido útil"],otra:["❓","Otra","A la espera de otra resolución"]};
 window.rcVotoHTML=i=>{const ed=(typeof tecnico!="undefined"&&tecnico)||(typeof admin!="undefined"&&admin);if(!ed)return"";const v=i.iaVoto&&i.iaVoto.v;
  return `<span class="rcVot">${Object.entries(V).map(([k,[ic,t,tt]])=>`<button type="button" class="v-${k}${v===k?" on":""}" title="${tt}" aria-label="${tt}" onclick="event.preventDefault();event.stopPropagation();rcVota('${i.id}','${k}')"><b>${ic}</b>${t}</button>`).join("")}</span>`};
 window.rcVotoNota=i=>{const x=i.iaVoto;if(!x||!x.v)return"";const [ic,,tt]=V[x.v]||[];return `<div class="rcVotN">${ic} ${E(tt)}${x.c?" · «"+E(x.c)+"»":""}${x.por?` <small>(${E(String(x.por).split("@")[0])})</small>`:""}</div>`};
 window.rcVota=async(id,v)=>{const i=(typeof inc!="undefined"?inc:[]).find(x=>x.id==id);if(!i)return;
  const ya=i.iaVoto&&i.iaVoto.v===v;
  if(ya){if(!confirm("¿Quitar tu valoración de esta resolución IA?"))return;delete i.iaVoto;sv("pbb_inc",inc);render();
   try{await sb.from("ia_valoracion").delete().eq("ot_id",String(id))}catch(e){}return}
  const q=v==="util"?"👍 Ha sido útil. ¿Qué fue lo decisivo? (opcional)":v==="no_util"?"👎 No ha sido útil. ¿Cuál fue la causa real o qué falló? (ayuda a que el agente aprenda)":"❓ A la espera de otra resolución. ¿Qué falta o qué se ha probado ya?";
  const c=prompt(q,(i.iaVoto&&i.iaVoto.c)||"");if(c===null)return;
  let por="";try{por=(user&&user.email)||""}catch(e){}
  i.iaVoto={v,c:String(c).trim().slice(0,800),por,ts:Date.now()};sv("pbb_inc",inc);render();
  try{msg(v==="util"?"👍 Gracias: el agente lo usará como resolución útil":v==="no_util"?"👎 Anotado: el agente lo tendrá en cuenta para no repetirlo":"❓ Anotado: a la espera de otra resolución")}catch(e){}
  try{const r=await sb.from("ia_valoracion").upsert({ot_id:String(id),orden:i.orden||null,pos:i.pos||null,tipo:i.tipo||null,voto:v,comentario:i.iaVoto.c||null,
    descripcion:String(i.desc||"").slice(0,1500),resolucion:String((i.resClaude&&i.resClaude.txt)||"").slice(0,6000),por,updated_at:new Date().toISOString()});
   if(r.error)console.warn("ia_valoracion",r.error.message)}catch(e){}
  try{if(typeof admin!="undefined"&&admin&&typeof window.pbbConocimientoSync=="function")window.pbbConocimientoSync(true)}catch(e){}};
})();
