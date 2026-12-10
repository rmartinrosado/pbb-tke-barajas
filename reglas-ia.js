/* ===== v1124 (02/12/2026): REGLAS FIJADAS CON EL TÉCNICO que se añaden al contexto de TODA consulta a la IA (consulta-sos:
   Gemini y Claude), para que el análisis diga lo que es cada aviso y no lo confunda. ===== */
(function(){"use strict";
const REGLAS=`
[REGLAS DE CAMPO FIJADAS POR EL TÉCNICO · OBLIGATORIAS]
- Una cosa es un LÍMITE DE TRABAJO activado (tope programado, módulo verde de entradas, normalmente una ADVERTENCIA de la Magelis) y otra un FC LÍMITE activado o un FRENO activado (final de carrera de SEGURIDAD pisado). Presenta exactamente lo que dice el aviso.
- «FRENO … activado» = FINAL DE CARRERA de seguridad pisado, nunca un límite de trabajo.
- «Freno de seguridad cabina activado» (alarma 009) = FC de freno del GIRO DE CABINA: izquierda IT-S3 (CABIZ) → P-A6 borna 2.4 (IN04), derecha IT-S3 (CABDE) → P-A6 borna 3.1 (IN05), folio 87, contacto NC 11-12, -CLEMA:1-2. Es UN SOLO final de carrera para los dos sentidos de giro de la cabina (confirmado en campo, 10/12/2026), con dos contactos NC 11-12: CABIZ → P-A6 2.4 (girando a la izquierda) y CABDE → P-A6 3.1 (girando a la derecha); el túnel B lleva otro FC propio, IT-S3 (TÚNEL) → P-A6 1.4. NO es el FC de inclinación IT-S2 / IT-S3 de E-A8 8.1 (folio 68) aunque compartan el código IT-S3 en los planos.
- «Freno de seguridad túnel B activado» (016) = IT-S3 (TÚNEL) → P-A6 borna 1.4.
- «Límite izquierdo / derecho de giro cabina» (246 / 247) es una ADVERTENCIA de límite de trabajo: C-B2 izquierda (P-A6 1.1) / C-B1 derecha (P-A6 2.1). No es FC ni freno.
- Si el aviso es de CABINA, es el GIRO DE CABINA: no presentes inclinación, extensión/retracción, túnel ni antiatrapamiento.
- En los planos un mismo código (p. ej. IT-S3) puede nombrar varios FC distintos: distínguelos por el paréntesis (CABIZ y CABDE son los dos contactos del mismo FC de freno de cabina; TÚNEL es otro FC) y por su circuito, y da solo el que corresponde al aviso.
- CAPOTA / DOSEL (corregido por el técnico 04/12/2026): los finales de carrera de capota son C-S15 (IZQUIERDA) y C-S16 (DERECHA), contacto NC 11-12, folio 59. C-S15 → C-X51:20 → E-X57:20 (hilo 273) → E-A2 borna 6.4 (mód. 3 LED 4). C-S16 → C-X51:21 → E-X57:21 (hilo 274) → E-A2 borna 7.1 (mód. 4 LED 1). +24 V común: hilo 189 en C-X51:1. ● = capota echada. Motores C-M4 (izq.) / C-M4.1 (dcha.), inversores E-K41/42 (izq.) y E-K43/44 (dcha.), guardamotores E-Q4 / E-Q4.1. NO EXISTE C-S4 en el proyecto. En una avería de capota/dosel NO se presentan finales de carrera de seguridad (E-A8), ni de traslación, extensión, rotonda o inclinación, ni puentes provisionales ni rescate con bypass: la PBB sigue operativa; primera actuación = plegar a mano el lado que falla y comprobar.
- Usa SOLO códigos de componente que existan en el proyecto (la lista va abajo). Si no sabes el código exacto de un elemento, descríbelo sin inventar código, borna, folio ni hilo.`;
/* v1152: lista de códigos válidos del proyecto para que la IA no invente códigos (p. ej. «C-S4») */
const codigos=()=>{try{const L=new Set(Object.keys(window.NOMBRES_EL||{}));(window.COMP_PLANOS||[]).forEach(x=>{if(Array.isArray(x)&&x[0])L.add(String(x[0]))});
 return [...L].filter(c=>/^[A-Z]{1,3}-[A-Z]{1,3}\d/.test(c)).sort().join(" ")}catch(e){return""}};
const of=window.fetch;if(!of||of.__rg)return;
const f=function(u,init){try{const url=String(u&&u.url||u||"");
 if(/\/functions\/v1\/consulta-sos/.test(url)&&init&&typeof init.body=="string"){const b=JSON.parse(init.body);
  if(b&&!String(b.contexto||"").includes("[REGLAS DE CAMPO FIJADAS")){b.contexto=String(b.contexto||"")+"\n"+REGLAS+(codigos()?"\n[CÓDIGOS DE COMPONENTE VÁLIDOS EN EL PROYECTO]\n"+codigos():"");init=Object.assign({},init,{body:JSON.stringify(b)})}}}catch(e){}
 return of.apply(this,[u,init])};f.__rg=1;window.fetch=f;
window.REGLAS_IA=REGLAS;

/* v1152: corrige en las OT ya analizadas el código inventado «C-S4» del FC de capota → C-S16 (derecho) / C-S15 (izquierdo) */
function corrige(){try{if(typeof inc=="undefined"||!Array.isArray(inc))return;let cambia=false;
 inc.forEach(i=>{const r=i&&i.resClaude;if(!r||typeof r.txt!="string"||!/C-S4(?!\d)/.test(r.txt))return;
  const ctx=(String(i.desc||"")+" "+r.txt).toLowerCase();if(!/capota|dosel|lona/.test(ctx))return;
  const izq=(ctx.match(/izquierd/g)||[]).length,der=(ctx.match(/derech/g)||[]).length;
  r.txt=r.txt.split("\n").map(l=>{if(!/C-S4(?!\d)/.test(l))return l;const ll=l.toLowerCase();
   const c=/izquierd/.test(ll)&&!/derech/.test(ll)?"C-S15":/derech/.test(ll)?"C-S16":(der>=izq?"C-S16":"C-S15");return l.replace(/C-S4(?!\d)/g,c)}).join("\n");cambia=true});
 if(cambia&&typeof sv=="function"){sv("pbb_inc",inc);try{if(typeof render=="function")render()}catch(e){}}}catch(e){}}
setTimeout(corrige,2500);setInterval(corrige,8000);
})();