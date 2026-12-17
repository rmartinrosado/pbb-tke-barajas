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
html.navAb #bbar{display:none!important}
/* v1334: barra derecha más ancha, en DOS columnas: caben todos los iconos con letra más grande */
html body #navd#navd.nd2{display:grid!important;grid-template-columns:repeat(2,var(--hkS));column-gap:6px;row-gap:5px;align-content:start;justify-content:start;
 width:calc(var(--hkS) * 2 + 6px + 6px + 32px)!important;overflow-y:auto!important}
html body #navd#navd.nd2>.navdsep{grid-column:1 / -1;margin:2px 0 0!important}html body #navd#navd.nd2>.navdsep2{margin-top:4px!important;padding-top:6px!important}
html body #navd#navd.nd2>.hki{width:var(--hkS)!important;height:var(--hkS)!important;aspect-ratio:auto!important;margin:0!important;padding:calc(var(--hkS) * .2) 2px 3px!important}
html body #navd#navd.nd2 .hki svg{width:calc(var(--hkS) * .38)!important;height:calc(var(--hkS) * .38)!important}
html body #navd#navd.nd2 .hki i.tkn{display:block!important}`;
  document.head.appendChild(st);
  const abierta=n=>{if(!n)return false;if(n.id=="navd")return n.classList.contains("abre");const bg=document.getElementById("navbg");return !!(bg&&bg.classList.contains("abre"))||n.classList.contains("abre")};
  const items=n=>[...(n.id=="nav"?n.querySelectorAll(":scope>button"):n.querySelectorAll(".hki"))].filter(e=>getComputedStyle(e).display!="none");
  /* v1333: el tamaño se calcula SIEMPRE, también con la barra cerrada (está maquetada aunque oculta y desplazada), así al abrirla
     ya sale con el tamaño final y no se ve el «temblor» del ajuste. Límite = alto máximo de la barra (max-height), que no depende
     de si está abierta ni de lo que ya ocupa. Cálculo determinista: siempre da el mismo resultado. */
  /* barra derecha: 2 columnas; tamaño de botón y de letra para que quepa todo y no se corte ningún texto */
  function ajustaD(n){const it=items(n);if(!it.length)return;n.classList.add("nd2");n.classList.remove("hkc","hkcs");
    const cs=getComputedStyle(n);const mx=parseFloat(cs.maxHeight);const lim=(isFinite(mx)&&mx>0?mx:innerHeight*0.85)-(n.offsetHeight-n.clientHeight);
    /* filas: cada rótulo (Accesos / Admin) empieza fila nueva; 2 botones por fila */
    let filas=0,col=0,seps=0;[...n.children].forEach(c=>{if(getComputedStyle(c).display=="none"||getComputedStyle(c).position=="absolute")return;
      if(c.classList.contains("hki")){if(col==0)filas++;col=(col+1)%2}else{col=0;seps+=c.offsetHeight+6}});
    const pads=parseFloat(cs.paddingTop||0)+parseFloat(cs.paddingBottom||0),rg=5;
    const firma=filas+"|"+Math.round(lim)+"|"+seps;if(n.dataset.hkf===firma)return;
    const sz=Math.max(40,Math.min(76,Math.floor((lim-pads-seps-(filas-1)*rg-6)/Math.max(1,filas))));
    n.style.setProperty("--hkS",sz+"px");n.dataset.hkf=firma}
  /* el tamaño de letra lo ajusta nav-derecha.js (máx. 11 px y lo reduce solo si el texto no cabe en el botón) */
  window.pbbNavDAjusta=()=>{const n=document.getElementById("navd");if(n){n.dataset.hkf="";ajustaD(n)}};
  function ajusta(n){if(!n||!n.getClientRects().length)return;if(n.id=="navd")return ajustaD(n);const it=items(n);if(!it.length)return;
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
