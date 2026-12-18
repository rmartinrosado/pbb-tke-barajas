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
  /* v1348: cada actuación es NUEVA: sin referencias a otras pasarelas ni a OT anteriores */
  window.PBB_SOLO_ESTA_OT="REDACCIÓN: escribe la actuación SOLO para ESTA OT y ESTA pasarela. No cites otras pasarelas (números de PBB distintos), ni OT, órdenes o fechas de casos anteriores, ni «caso real / validado en la PBB …»: usa lo aprendido sin nombrar de dónde viene.";
  window.pbbPautaSeg=function(al,sin){const I=info(al,sin);if(!I.aplica)return "";
    if(I.elementos.length)return `PAUTA LÍNEA DE SEGURIDADES: la Magelis SÍ indica el elemento activado (${I.elementos.map(c=>c+" "+ELEM[c]).join(" · ")}). La ${I.linea.join("/")} es la consecuencia: actúa en ESE elemento y en su señal; no propongas revisar otros elementos de campo.`;
    return ["PAUTA OBLIGATORIA · LÍNEA DE SEGURIDADES SIN ELEMENTO INDICADO (manda sobre cualquier otra propuesta; validada en campo):",
      `- La Magelis NO indica ningún componente accionado${I.dicho?" y el técnico confirma que no hay ninguno":""}: el bucle NO se abre por accionamiento de seguridades, sino por la DESCONEXIÓN DE UN CABLE (vena suelta o borna con mal contacto) que corta los 24 V del bucle.`,
      "- NO propongas revisar componentes de campo ni del armario (setas, bumpers, bordes de ruedas, finales de carrera, módulos, contactores, bobinas). No hagas referencia a componentes: la actuación es el CABLE.",
      "- ACTUACIÓN MÁS EFICAZ Y RESOLUTIVA (1ª): TIMBRADO de la manguera que une el CBTH con la PASARELA (ECBTH-W): vena 9 E-X61:9 ↔ CBTH-X61:9 y vena 8 CBTH-X61:8 ↔ E-X61:8 (continuidad ≈0 Ω), tirando suavemente de cada hilo y reapretando las bornas (el punto más probable: vena 9, hilo 181, en CBTH-X61:9).",
      "- INSPECCIÓN CABLE A CABLE, BORNA A BORNA (2ª), con tensión, midiendo ≈24 V contra el 0 V del armario E (E-X68:2) en la trayectoria de la señal de ORIGEN a DESTINO: E-A8 UT2 (origen) → hilo 181 → E-X61:9 → manguera ECBTH-W vena 9 → CBTH-X61:9 → paso interno del CBTH → CBTH-X61:8 → ECBTH-W vena 8 → E-X61:8 → E-X59:13 → hilo 258 → P-X51:13 (EP-W1) → P-X53:8 → P-X53:7 → hilo 356 → P-X51:12 → E-X59:12 → E-X55:20 → H-X51:20 (EH-W1) → H-X51:29 → H-X51:14 → E-X55:14 → hilo 624 → E-A8 4.1 (destino). El corte está entre la última borna con 24 V y la primera sin tensión.",
      "- Si es INTERMITENTE: mover suavemente las mangueras (ECBTH-W en el CBTH, EP-W1, EH-W1) mirando si vuelve la 011.",
      "- Presenta la resolución con esa trayectoria de 24 V de origen a destino. No inventes componentes accionados."].join("\n")};
})();
