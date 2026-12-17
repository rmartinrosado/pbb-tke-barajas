/* ===== v1332 · BARRAS LATERALES COMPACTAS: todos los iconos a la vista al abrirlas =====
   Al abrir la barra lateral izquierda (#nav) o la derecha (#navd) se calcula el tamaño de cada botón para que quepan TODOS en el
   alto de la pantalla sin desplazarse (máx. 61 px, como antes; mín. 34 px). Icono y texto se escalan con el botón; el número
   pequeño (01, 02…) se oculta si el botón baja de 48 px. Con una barra abierta, la barra inferior se oculta para no taparla. ===== */
(function(){
  const st=document.createElement("style");
  st.textContent=`html body #nav.hkc>button,html body #navd#navd.hkc>.hki{aspect-ratio:auto!important;height:var(--hkS)!important;min-height:0!important;
 padding:calc(var(--hkS) * .17) 2px 2px!important;margin:2px 0!important;gap:1px!important;justify-content:center!important}
html body #nav.hkc>button svg,html body #navd#navd.hkc .hki svg{width:calc(var(--hkS) * .44)!important;height:calc(var(--hkS) * .44)!important}
html body #nav.hkc>button,html body #navd#navd.hkc .hki span{font-size:max(6.8px,calc(var(--hkS) * .128))!important;line-height:1.05!important}
html body #nav.hkcs>button i.tkn,html body #navd#navd.hkcs .hki i.tkn{display:none!important}
html.navAb #bbar{display:none!important}`;
  document.head.appendChild(st);
  const abierta=n=>{if(!n)return false;if(n.id=="navd")return n.classList.contains("abre");const bg=document.getElementById("navbg");return !!(bg&&bg.classList.contains("abre"))||n.classList.contains("abre")};
  const items=n=>[...(n.id=="nav"?n.querySelectorAll(":scope>button"):n.querySelectorAll(".hki"))].filter(e=>getComputedStyle(e).display!="none");
  /* alto disponible fijo: desde la cabecera hasta el pie de la barra (no depende de lo que ya ocupa, que encoge con los botones) */
  function ajusta(n){const it=items(n);if(!it.length)return;const r=n.getBoundingClientRect();
    const hd=document.querySelector("header");const top=Math.max(8,(hd?hd.getBoundingClientRect().bottom:0)+8);
    const cs=getComputedStyle(n);const mx=parseFloat(cs.maxHeight);const maxH=Math.min(Math.min(r.bottom,innerHeight)-top,isFinite(mx)&&mx>0?mx:1e9,n.scrollHeight>n.clientHeight+1?n.clientHeight:1e9);
    const extra=parseFloat(cs.paddingTop||0)+parseFloat(cs.paddingBottom||0)+[...n.children].filter(c=>!it.includes(c)&&getComputedStyle(c).display!="none"&&getComputedStyle(c).position!="absolute").reduce((a,c)=>a+c.getBoundingClientRect().height,0);
    let s=Math.max(34,Math.min(61,Math.floor((maxH-extra)/it.length)-4));
    const pon=v=>{if(n.style.getPropertyValue("--hkS")!==v+"px")n.style.setProperty("--hkS",v+"px");n.classList.add("hkc");n.classList.toggle("hkcs",v<48)};
    pon(s);for(let k=0;k<12&&n.scrollHeight>maxH+1&&s>34;k++){s=Math.max(34,s-Math.ceil((n.scrollHeight-maxH)/it.length)-1);pon(s)}}
  setInterval(()=>{let ab=false;["nav","navd"].forEach(id=>{const n=document.getElementById(id);if(abierta(n)){ab=true;ajusta(n)}});
    const h=document.documentElement;if(h.classList.contains("navAb")!==ab)h.classList.toggle("navAb",ab)},250);
  window.pbbNavAjusta=()=>["nav","navd"].forEach(id=>{const n=document.getElementById(id);if(n)ajusta(n)});
})();
