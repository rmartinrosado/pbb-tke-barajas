/* ===== v1259: Posición sin desplegable y con el cursor al abrir · v1208: recorrido del cursor en la ACTUACIÓN (SOS):
   al abrir → Posición · con la posición (3 cifras o Intro) → Nº o texto de la alarma ·
   sin número (Intro con el buscador vacío) o tras elegir la alarma → Síntoma en campo. ===== */
(function(){
 const $=id=>document.getElementById(id);
 const foco=el=>{if(!el)return;try{el.focus({preventScroll:true})}catch(_){el.focus()}try{el.scrollIntoView({block:"center",behavior:"smooth"})}catch(_){}};
 const sint=()=>foco($("sr_ob"));
 /* v1259: la Posición se TECLEA: sin desplegable de posiciones (se quita el datalist del campo, que en iPhone abría la lista)
    y el cursor entra en Posición en el mismo toque que abre la Actuación (así iOS saca el teclado numérico) */
 const sinLista=()=>{const p=$("sr_p");if(p&&p.hasAttribute("list"))p.removeAttribute("list")};
 const oR=window.sosRap;if(typeof oR=="function")window.sosRap=function(){const r=oR.apply(this,arguments);
  try{sinLista();const p=$("sr_p");if(p&&!p.value){try{p.focus({preventScroll:true})}catch(_){p.focus()}}}catch(_){}return r};
 /* al abrir la actuación: cursor en Posición */
 new MutationObserver(()=>{sinLista();const f=$("sostf"),p=$("sr_p");if(f&&p&&!f.dataset.flujo&&f.offsetParent!==null){f.dataset.flujo="1";if(!p.value)setTimeout(()=>{if(document.activeElement!==p&&!p.value)foco(p)},350)}})
  .observe(document.body,{childList:true,subtree:true});
 document.addEventListener("input",e=>{const t=e.target;
  if(t&&t.id==="sr_p"&&/^\d{3}$/.test(String(t.value).trim()))setTimeout(()=>{if(document.activeElement===t)foco($("rcs_q"))},250)},true);
 document.addEventListener("keydown",e=>{const t=e.target;if(e.key!=="Enter"||!t)return;
  if(t.id==="sr_p"){e.preventDefault();foco($("rcs_q"))}
  else if(t.id==="rcs_q"&&!String(t.value).trim()){e.preventDefault();sint()}},true);
 /* al elegir una alarma de la lista → Síntoma en campo */
 document.addEventListener("click",e=>{const l=$("rcs_l");if(l&&l.contains(e.target)&&e.target.closest(".rcsit"))setTimeout(sint,300)},true);
})();
