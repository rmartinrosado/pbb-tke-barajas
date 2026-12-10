/* ===== v1265 (10/12/2026): FORMATO INICIAL DE LA PWA en Registrar OT, Actuación (SOS), Histórico de actuaciones y Alarma Sigma
   Mismo aspecto que «Campo» e «Importar hoja»: letra del sistema, sin mayúsculas forzadas ni letras espaciadas, sin cuadrícula de
   fondo, títulos sin degradado y botones principales azules lisos. Se mantienen las cajas, los datos, los ids y la lógica.
   (El id se repite en los selectores para ganar a los temas anteriores, que usan !important.) ===== */
(function(){"use strict";
const SYS='-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,system-ui,sans-serif';
const Z=["#app#app#app.regot","#sheet#sheet#sheet.sost","#sheet#sheet#sheet.tkhis","#sheetc#sheetc#sheetc .sigF"];
const all=f=>Z.map(f).join(",");
const st=document.createElement("style");st.textContent=`
${all(z=>`${z}`)}{--tkmo:${SYS}}
${all(z=>`${z},${z} *:not(svg):not(path)`)}{font-family:${SYS}!important;letter-spacing:normal!important;text-transform:none!important}
/* sin cuadrícula de fondo */
${all(z=>`${z}>.card::before,${z} .card::before,${z} .sostp::before,${z} .card.tkc::before,${z}::before`)}{background-image:none!important}
#sheet#sheet.tkhis>div::before,#sheet#sheet:has(.sigF)>div::before,#sheet#sheet.sost>div::before{background-image:none!important}
/* títulos: sin degradado en el texto */
${all(z=>`${z} h3,${z} h3>span,${z} .hct1>span,${z} .sosrh span,${z} .sostpt,${z} .sostpt *,${z} .shh *:not(button):not(svg):not(path),${z} .shh button span,${z} .shh button b,${z} .sosr2t>span,${z} .soshb small`)}{background:none!important;-webkit-text-fill-color:currentColor!important;color:var(--tx)!important}
${all(z=>`${z} h3`)}{font-size:20px!important;font-weight:800!important}
${all(z=>`${z} label`)}{font-size:12.5px!important;font-weight:700!important}
/* botones principales azules lisos (los verdes de aceptar/analizar y los de estado se mantienen) */
${all(z=>`${z} button.pri:not(.oiok):not([class*="ok"]),${z} .sigOk,${z} .sigAc,${z} .tchips>button.pri`)}{background:#2563eb!important;background-image:none!important;border:0!important;color:#fff!important;box-shadow:none!important;border-radius:10px!important;font-weight:800!important}
${all(z=>`${z} .sigAc *,${z} button.pri *`)}{color:#fff!important;-webkit-text-fill-color:#fff!important}
${all(z=>`${z} button.sec`)}{border-radius:10px!important;font-weight:700!important}
`;document.head.appendChild(st);
})();
