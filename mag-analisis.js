/* ===== v1128 (02/12/2026): la ALARMA DE LA MAGELIS de la OT (i.alMag, elegida en el registro o desde el SOS) cuenta en el
   análisis igual que la descripción. Antes el análisis solo leía descripción, definición, comentario y observaciones: una OT
   con descripción «Alarma» y Magelis «009 Freno de seguridad cabina activado» (PBB 544, OT 596580) no sacaba el puente
   provisional ni la primera actuación. Se envuelven las funciones de análisis (las más externas, este script va el último)
   pasándoles una copia de la OT con la alarma añadida al final de la descripción. ===== */
(function(){"use strict";
const nrm=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
function conMag(i){if(!i||typeof i!="object")return i;const m=String(i.alMag||"").trim();if(!m)return i;
 const d=String(i.desc||"");const falta=m.split(/\n+/).filter(l=>l.trim()&&!nrm(d).includes(nrm(l.replace(/^\d{3}\s+/,"")))) ;if(!falta.length)return i;
 const c=Object.assign({},i);c.desc=(d?d+" · ":"")+falta.join(" · ");return c}
window.otConMag=conMag;
["anaOT","segOT","puentesOT","otPrimAct","hidrOT","resetAplica"].forEach(n=>{try{const o=window[n];if(typeof o!="function"||o.__mag)return;
 const f=function(i){return o.apply(this,[conMag(i)].concat([].slice.call(arguments,1)))};f.__mag=1;window[n]=f;
 try{(0,eval)(n+"=window."+n)}catch(e){}}catch(e){}});
/* _croqLista se publica más tarde: se envuelve cuando aparece */
(function eng(k){const o=window._croqLista;if(typeof o=="function"&&!o.__mag){const f=function(i){return o.apply(this,[conMag(i)].concat([].slice.call(arguments,1)))};f.__mag=1;window._croqLista=f;return}
 if(k<40)setTimeout(()=>eng(k+1),250)})(0);
try{if(typeof render=="function")setTimeout(render,0)}catch(e){}
})();
