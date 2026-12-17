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
  /* v1333: el tamaño se calcula SIEMPRE, también con la barra cerrada (está maquetada aunque oculta y desplazada), así al abrirla
     ya sale con el tamaño final y no se ve el «temblor» del ajuste. Límite = alto máximo de la barra (max-height), que no depende
     de si está abierta ni de lo que ya ocupa. Cálculo determinista: siempre da el mismo resultado. */
  function ajusta(n){if(!n||!n.getClientRects().length)return;const it=items(n);if(!it.length)return;
    const cs=getComputedStyle(n);const mx=parseFloat(cs.maxHeight);const bord=n.offsetHeight-n.clientHeight;
    const lim=(isFinite(mx)&&mx>0?mx:innerHeight*0.82)-bord;
    /* separación real entre botones (offsetTop no se ve afectado por el desplazamiento de la animación) */
    const o=it.length>1?Math.max(0,(it[1].offsetTop-it[0].offsetTop)-it[0].offsetHeight):4;
    const arriba=Math.max(0,it[0].offsetTop),abajo=parseFloat(cs.paddingBottom||0)+2;
    const firma=it.length+"|"+Math.round(lim)+"|"+o+"|"+arriba;if(n.dataset.hkf===firma&&n.classList.contains("hkc"))return;
    const s=Math.max(34,Math.min(61,Math.floor((lim-arriba-abajo-(it.length-1)*o)/it.length)));
    n.style.setProperty("--hkS",s+"px");n.classList.add("hkc");n.classList.toggle("hkcs",s<48);
    n.dataset.hkf=firma}
  const todas=()=>["nav","navd"].forEach(id=>ajusta(document.getElementById(id)));
  setInterval(todas,500);addEventListener("resize",()=>setTimeout(todas,50));
  /* justo al tocar la pestaña, antes de que empiece a abrirse */
  document.addEventListener("pointerdown",e=>{if(e.target&&e.target.closest&&e.target.closest("#navtab,#navdtab"))todas()},true);
  setInterval(()=>{let ab=false;["nav","navd"].forEach(id=>{const n=document.getElementById(id);if(abierta(n))ab=true});
    const h=document.documentElement;if(h.classList.contains("navAb")!==ab)h.classList.toggle("navAb",ab)},250);
  window.pbbNavAjusta=()=>{["nav","navd"].forEach(id=>{const n=document.getElementById(id);if(n)n.dataset.hkf=""});todas()};
})();
