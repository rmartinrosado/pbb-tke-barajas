/* ===== v1124 (02/12/2026): REGLAS FIJADAS CON EL TÉCNICO que se añaden al contexto de TODA consulta a la IA (consulta-sos:
   Gemini y Claude), para que el análisis diga lo que es cada aviso y no lo confunda. ===== */
(function(){"use strict";
const REGLAS=`
[REGLAS DE CAMPO FIJADAS POR EL TÉCNICO · OBLIGATORIAS]
- Una cosa es un LÍMITE DE TRABAJO activado (tope programado, módulo verde de entradas, normalmente una ADVERTENCIA de la Magelis) y otra un FC LÍMITE activado o un FRENO activado (final de carrera de SEGURIDAD pisado). Presenta exactamente lo que dice el aviso.
- «FRENO … activado» = FINAL DE CARRERA de seguridad pisado, nunca un límite de trabajo.
- «Freno de seguridad cabina activado» (alarma 009) = FC de freno del GIRO DE CABINA: izquierda IT-S3 (CABIZ) → P-A6 borna 2.4 (IN04), derecha IT-S3 (CABDE) → P-A6 borna 3.1 (IN05), folio 87, contacto NC 11-12, -CLEMA:1-2. NO es el FC de inclinación IT-S2 / IT-S3 de E-A8 8.1 (folio 68) aunque compartan el código IT-S3 en los planos.
- «Freno de seguridad túnel B activado» (016) = IT-S3 (TÚNEL) → P-A6 borna 1.4.
- «Límite izquierdo / derecho de giro cabina» (246 / 247) es una ADVERTENCIA de límite de trabajo: C-B2 izquierda (P-A6 1.1) / C-B1 derecha (P-A6 2.1). No es FC ni freno.
- Si el aviso es de CABINA, es el GIRO DE CABINA: no presentes inclinación, extensión/retracción, túnel ni antiatrapamiento.
- En los planos un mismo código (p. ej. IT-S3) puede nombrar varios FC distintos: distínguelos por el paréntesis (CABIZ, CABDE, TÚNEL…) y por su circuito, y da solo el que corresponde al aviso.`;
const of=window.fetch;if(!of||of.__rg)return;
const f=function(u,init){try{const url=String(u&&u.url||u||"");
 if(/\/functions\/v1\/consulta-sos/.test(url)&&init&&typeof init.body=="string"){const b=JSON.parse(init.body);
  if(b&&!String(b.contexto||"").includes("[REGLAS DE CAMPO FIJADAS")){b.contexto=String(b.contexto||"")+"\n"+REGLAS;init=Object.assign({},init,{body:JSON.stringify(b)})}}}catch(e){}
 return of.apply(this,[u,init])};f.__rg=1;window.fetch=f;
window.REGLAS_IA=REGLAS;
})();
