/* ===== v1259: Posición sin desplegable y con el cursor al abrir · v1208: recorrido del cursor en la ACTUACIÓN (SOS):
   al abrir → Posición · con la posición (3 cifras o Intro) → Nº o texto de la alarma ·
   sin número (Intro con el buscador vacío) o tras elegir la alarma → Síntoma en campo. ===== */
(function(){
 const $=id=>document.getElementById(id);
 const foco=el=>{if(!el)return;try{el.focus({preventScroll:true})}catch(_){el.focus()}try{el.scrollIntoView({block:"center",behavior:"smooth"})}catch(_){}};
 const sint=()=>foco($("sr_ob"));
 /* v1313: a la alarma Magelis se pasa con la LISTA desplegada y SIN teclado (antes se enfocaba el buscador y salía el teclado).
    Para escribir en el buscador, tocar otra vez la caja con la lista abierta (como en v917). */
 const lista=()=>{const q=$("rcs_q");if(!q)return;try{const a=document.activeElement;if(a&&a!==document.body&&a.blur)a.blur()}catch(_){}
  setTimeout(()=>{try{q.dispatchEvent(new Event("focus"));q.dispatchEvent(new Event("click"))}catch(_){}
   /* la caja de la alarma (con el título «2 Alarma Magelis») sube arriba para ver la lista */
   setTimeout(()=>{try{let bx=q;for(let e=q.parentElement,k=0;e&&k<8;e=e.parentElement,k++){if(/ALARMA MAGELIS/i.test((e.textContent||"").slice(0,400))&&e.getBoundingClientRect().height<4000){bx=e;break}}let sc=bx.parentElement;
    while(sc&&sc!==document.body){const o=getComputedStyle(sc).overflowY;if((o=="auto"||o=="scroll")&&sc.scrollHeight>sc.clientHeight+4)break;sc=sc.parentElement}
    if(sc&&sc!==document.body){let st=0;sc.querySelectorAll(":scope>*").forEach(c=>{const cs=getComputedStyle(c);if(cs.position=="sticky"&&c.getBoundingClientRect().top<=sc.getBoundingClientRect().top+40)st=Math.max(st,c.getBoundingClientRect().bottom-sc.getBoundingClientRect().top)});
    const top=sc.scrollTop+bx.getBoundingClientRect().top-sc.getBoundingClientRect().top-st-8;sc.scrollTo({top:Math.max(0,top),behavior:"smooth"})}
    else bx.scrollIntoView({block:"start",behavior:"smooth"})}catch(_){}},120)},80)};
 window.sosAlarmaLista=lista;
 /* v1259: la Posición se TECLEA: sin desplegable de posiciones (se quita el datalist del campo, que en iPhone abría la lista)
    y el cursor entra en Posición en el mismo toque que abre la Actuación (así iOS saca el teclado numérico) */
 const sinLista=()=>{const p=$("sr_p");if(p&&p.hasAttribute("list"))p.removeAttribute("list")};
 const oR=window.sosRap;if(typeof oR=="function")window.sosRap=function(){const r=oR.apply(this,arguments);
  try{sinLista();const p=$("sr_p");if(p&&!p.value){try{p.focus({preventScroll:true})}catch(_){p.focus()}}}catch(_){}return r};
 /* al abrir la actuación: cursor en Posición */
 new MutationObserver(()=>{sinLista();const f=$("sostf"),p=$("sr_p");if(f&&p&&!f.dataset.flujo&&f.offsetParent!==null){f.dataset.flujo="1";if(!p.value)setTimeout(()=>{if(document.activeElement!==p&&!p.value)foco(p)},350)}})
  .observe(document.body,{childList:true,subtree:true});
 document.addEventListener("input",e=>{const t=e.target;
  if(t&&t.id==="sr_p"&&/^\d{3}$/.test(String(t.value).trim()))setTimeout(()=>{if(document.activeElement===t)lista()},250)},true);
 document.addEventListener("keydown",e=>{const t=e.target;if(e.key!=="Enter"||!t)return;
  if(t.id==="sr_p"){e.preventDefault();lista()}
  else if(t.id==="rcs_q"&&!String(t.value).trim()){e.preventDefault();sint()}},true);
 /* al elegir una alarma de la lista → Síntoma en campo */
 document.addEventListener("click",e=>{const l=$("rcs_l");if(l&&l.contains(e.target)&&e.target.closest(".rcsit"))setTimeout(sint,300)},true);
})();
