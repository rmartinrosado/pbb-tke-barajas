/* ===== v1341 · PAUTA «LÍNEA DE SEGURIDADES SIN ELEMENTO» para la IA, el agente y la primera actuación =====
   Caso: alarma de la línea de seguridades (011 · 013 · 024 · 065) y la Magelis NO indica ningún elemento de campo activado
   (ni seta, ni bumper, ni final de carrera…), o el técnico dice que no hay ningún elemento de campo accionado.
   Entonces NO se manda a «mirar y comprobar los elementos de campo» (y menos los BORDES DE RUEDAS: su activación la indica la
   Magelis como 010 «Bumpers de la traslación» = bandas de traslación activadas; sin esa alarma no se miran).
   Se acota en el armario: LED de E-A8 / E-A9 / E-A10 → si uno está apagado sin alarma de su elemento, el corte está en el cable
   (hilo suelto, borna floja, conector) entre el elemento y el módulo; si están todos encendidos → E-A6, bobinas y retornos de
   E-K0 / E-K0.1. Puede ser un cable suelto.
   · window.pbbPautaSeg(alarmas, sintoma) → texto de la pauta para la IA / el agente ("" si no aplica).
   · window.pbbPautaSegInfo(alarmas, sintoma) → {aplica, elementos[], sinElemento, dicho} (para la tarjeta 🧭 y las pruebas). ===== */
(function(){
  "use strict";
  const LINEA=new Set(["011","013","024","065"]);
  /* alarmas de ELEMENTO de campo de seguridad (la Magelis dice qué elemento se ha activado) */
  const ELEM={"001":"FC de seguridad","002":"FC de seguridad","003":"FC de seguridad","004":"FC de seguridad","005":"FC de giro en traslación",
    "006":"seta hidráulico izq.","007":"seta hidráulico dcha.","008":"seta del pupitre","009":"freno de seguridad de cabina",
    "010":"bordes de ruedas (bumpers / bandas de traslación)","012":"seta del hidráulico","014":"seta del armario de operaciones",
    "015":"bumper de ala","021":"bumper del brazo autonivelador","028":"seta del pupitre","060":"seta PCAir"};
  const DICHO=/\b(no\s+hay|sin|ning[uú]n|ningun[ao]?|nada)\b[^.\n]{0,40}\b(elemento|seta|bumper|banda|borde|final|fc|activad|accionad|pisad)/i;
  /* al = texto de las alarmas (de ahí salen los códigos) · sin = síntoma / observaciones / mensaje del técnico */
  function info(al,sin){al=String(al||"");const cods=[...new Set((al.match(/(?:^|[^\d.,])(\d{3})(?![\d.,])/g)||[]).map(x=>x.replace(/\D/g,"")))];
    const linea=cods.filter(c=>LINEA.has(c)),elementos=cods.filter(c=>ELEM[c]);
    const dicho=DICHO.test(String(sin||""));
    return {aplica:linea.length>0,linea,elementos,sinElemento:linea.length>0&&!elementos.length,dicho}}
  window.pbbPautaSegInfo=info;
  window.pbbPautaSeg=function(al,sin){const I=info(al,sin);if(!I.aplica)return "";
    if(I.elementos.length)return `PAUTA LÍNEA DE SEGURIDADES: la Magelis SÍ indica el elemento activado (${I.elementos.map(c=>c+" "+ELEM[c]).join(" · ")}). La ${I.linea.join("/")} es la consecuencia: actúa en ESE elemento y en su señal; no propongas revisar otros elementos de campo.`;
    return ["PAUTA OBLIGATORIA · LÍNEA DE SEGURIDADES SIN ELEMENTO INDICADO (manda sobre cualquier otra propuesta):",
      `- La Magelis NO indica ningún elemento de campo de seguridad activado${I.dicho?" y el técnico confirma que no hay ninguno accionado":""}. NO propongas «mirar / comprobar los elementos de campo» ni recorrerlos uno a uno, ni setas, ni finales de carrera, ni bumpers.`,
      "- En particular NO mandes a revisar los BORDES DE RUEDAS: su activación la indica la Magelis con la 010 «Bumpers de la traslación» (bandas de traslación activadas). Sin esa alarma, quedan descartados.",
      "- ACOTA EN EL ARMARIO E: 1º LED de los módulos de seguridad amarillos E-A8, E-A9 y E-A10. Si uno está APAGADO sin alarma de su elemento → el corte está en el CABLEADO de esa entrada (hilo suelto, borna floja, conector o manguera) entre el elemento y el módulo: medir ≈24 VDC borna a borna desde el módulo hacia el elemento, por el recorrido del plano (borneros de paso E-X68.1 / P-X92, mangueras EP-W…), hasta donde se pierde; apretar bornas y revisar conectores.",
      "- 2º Si están TODOS ENCENDIDOS → el lado del armario: LED de las salidas E-A6 3.1 / 4.1, ≈24 VDC en las bobinas de E-K0 (hilos 616 / 617) y E-K0.1 (618 / 619), y los retornos: E-K0 21-22 → hilo 250 → E-A0 1.1 · E-K0.1 → hilo 741 → P-A5 4.1. Alimentación de seguridades: +24 V hilo 613 en E-X68:6 (E-Q30.4).",
      "- Si es INTERMITENTE: con la PBB en servicio, mover suavemente mangueras y bornas de ese recorrido mirando los LED; lo más probable es un cable suelto o una borna floja.",
      "- No inventes elementos activados que no estén en los datos."].join("\n")};
})();
