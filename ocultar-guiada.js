/* ===== v1126 (02/12/2026): FUERA LA «ACTUACIÓN GUIADA» de la vista de la PWA (pedido por el técnico).
   Con la primera actuación, Instrucciones (componentes a intervenir + recorrido origen → destino), la actuación más eficaz,
   la guía de campo y la Resolución IA hay datos de sobra: no se presenta ni se ve nada de la «Actuación guiada».
   · Ficha de OT: sin el desplegable «Actuación guiada» ni el botón rojo de Claude que salía solo por tenerla.
   · Guía de campo, sistemas y cotejo de planos: sin los botones «Pasar a «Actuación guiada» de la OT» ni su aviso.
   · Resolución IA: sin la caja «Actuación GUIADA», «Pegar desde el portapapeles», la papelera y la impresora de esa caja.
   El campo se conserva por dentro (OT antiguas, exportación y consulta a la IA) para no romper nada; simplemente no se ve. ===== */
(function(){"use strict";
const st=document.createElement("style");st.textContent=`
#app .card.ot .gfrow>details,#app .card.ot .otcl,
button[onclick^="gCopia"],button[onclick^="pcCopia"],button[onclick^="sisCopia"],
#t_gui,label:has(+#t_gui),button[onclick^="pegaGui"],[onclick*="gLimpiaGui"],.gprint,
.ocgui{display:none!important}`;document.head.appendChild(st);
const RX=/actuaci[oó]n guiada/i;
function limpia(){
 /* avisos y botones que solo hablan de pasar algo a la actuación guiada */
 document.querySelectorAll("button,summary,label,.mu").forEach(e=>{if(e.classList.contains("ocgui"))return;
  const t=e.textContent||"";if(!RX.test(t))return;if(e.matches(".mu")&&t.length>220)return;e.classList.add("ocgui")});
 /* lo que pueda quedar junto a la caja de la Resolución IA */
 const g=document.getElementById("t_gui");if(g){let n=g.nextElementSibling;while(n&&n.tagName=="BUTTON"){n.classList.add("ocgui");n=n.nextElementSibling}}}
let t=0;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(limpia,80)}).observe(document.documentElement,{childList:true,subtree:true});
setTimeout(limpia,500);
})();
