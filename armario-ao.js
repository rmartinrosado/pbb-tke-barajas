/* ===== v1047: ARMARIO AO (cuadro de servicios auxiliares de AENA en la posición) =====
   Fuentes: plano «Armario CBTH posición 504» (ThyssenKrupp Airport Services, 21/03/2013, hojas 8 y 9 · regleteros X2 y X3),
   esquema PBB 504/508 T87911031260 (folio 11 · +CBTH-X61 ↔ +E-X61, manguera ECBTH-W 25x) y fotos de campo del técnico (30/11/2026).
   El AO tiene: pulsadores ENROLLAR / DESENROLLAR del 400 Hz, selector DESBLOQUEO «400Hz-PBB-PCA», pilotos SERVICIO / ALARMA de 400 Hz, PCA y PBB,
   bloque AIRE ACONDICIONADO (selector NB / WB / 1T, PARADA, MARCHA, selector REFRIGERACIÓN / CALEFACCIÓN, MANGUERA RECOGIDA / COMPLETAMENTE EXTENDIDA,
   ENROLLAR / DESENROLLAR manguera) y la seta EMERGENCIA. Sus señales llegan al CBTH por el regletero X3 (25-44) y del CBTH a la PBB por X2 = +CBTH-X61 → +E-X61.
   Lo no confirmado va a docs/revisiones-campo.json (RC-016 a RC-019). ===== */
(function(){"use strict";
/* CBTH X3 · 25-48 · lado ARMARIO AO (hoja 9) */
const X3=[["25-26","Seta de emergencia del AO para el A/A (contacto)"],["27-28","Seta de emergencia del AO para la guía de atraque"],["29-30","Seta de emergencia del AO para la pasarela"],
 ["31","Común 24 V del A/A"],["32","Marcha A/A desde el AO"],["33","Paro A/A desde el AO"],["34","Selector avión NB desde el AO"],["35","Selector avión WB desde el AO"],["36","Selector avión Jumbo desde el AO"],
 ["37","Común 24 V de la pasarela para el AO"],["38","Desbloqueo pasarela desde el AO"],["39","Bloqueo pasarela por conector 400 Hz al 90 %"],["40","Bloqueo pasarela por convertidor 400 Hz en servicio"],
 ["41","Bloqueo pasarela por seta del AO"],["42","Común enrollar / desenrollar manguera A/A"],["43","Enrollar manguera A/A"],["44","Desenrollar manguera A/A"],["45-48","No conexionado"]];
/* CBTH X2 = +CBTH-X61 (mismas bornas) → manguera ECBTH-W → +E-X61 (hoja 8 del CBTH · folio 11 del esquema PBB) */
const X2=[["1","Común −24 V del CBTH"],["2","Pasarela activada"],["3","Pasarela en servicio"],["4","Pasarela en mantenimiento"],["5","Pasarela en anomalía"],["6-7","Interruptor de entrada de la pasarela"],
 ["8-9","Seta de emergencia del AO en la línea de seguridades de la pasarela (serie con setas H-S3/H-S4/CP-S5 → E-A8 borna 4.1)"],["10","Común +24 V desde la pasarela"],
 ["11","Bloqueo pasarela por máquina A/A → E-A2 borna 4.4"],["12","Bloqueo pasarela por carrito A/A → E-A2 borna 5.1"],["13","Desbloqueo pasarela desde el AO → E-A3 borna 2.1 (BYPASS AO)"],
 ["14","Bloqueo pasarela por convertidor 400 Hz en servicio → E-A2 borna 6.1"],["15","Bloqueo pasarela por conector 400 Hz al 90 % → E-A2 borna 5.4"],["16","Bloqueo pasarela por seta del AO → E-A3 borna 1.1"],
 ["17","Común +24 V desde el A/A"],["18","Señal de carro abierto para el A/A"],["19-20","Sonda de temperatura 4-20 mA (caja sonda PCAir C1'-X100)"],["21","Común −24 V desde la pasarela"],["22-24","Libres"]];
window.AO={X2,X3};
const C=(t,o)=>Object.assign({t},o||{});
const PAS=[
 "Pilotos del AO: PBB SERVICIO (verde) y ALARMA (rojo) los da el CBTH con las señales de la PBB por CBTH-X2/X61: 2 activada, 3 servicio, 4 mantenimiento, 5 anomalía (salidas de E-A1 mód. 3).",
 "PBB bloqueada por el AO (no traslada): mirar en el PLC E-A2 bornas 4.4 (máquina A/A), 5.1 (carrito A/A), 5.4 (90 % conector 400 Hz), 6.1 (convertidor en servicio) y E-A3 borna 1.1 (seta AO). Llegan del CBTH por X61:11, 12, 15, 14 y 16.",
 "Seta EMERGENCIA del AO pulsada: abre la línea de seguridades de la PBB (CBTH X61:8-9, en serie con las setas H-S3/H-S4/CP-S5 → E-A8 borna 4.1) y bloquea por E-A3 borna 1.1. Rearmar la seta y la PBB.",
 "Selector DESBLOQUEO «400Hz-PBB-PCA» del AO: da el «desbloqueo PBB AO» (CBTH X3:38 → X61:13 → E-A3 borna 2.1, BYPASS AO). Con él se puede retirar la PBB con un servicio aún conectado: solo con el servicio comprobado y la manguera / el cable recogido.",
 "Medir en el CBTH: 24 V entre X2/X61:10 (común +24 V desde la PBB) y la borna de bloqueo. Con el servicio desconectado, el contacto del bloqueo debe dar tensión a la entrada del PLC (LED de E-A2 / E-A3 según el bloqueo).",
 C("Caja de bornas del tren de rodaje (+ACR, manguera ACRAO-W1 al AO): 40 bornas (1-15 + PE 16 · 17-39 + PE 40). Sin plano: ver RC-016.")];
const AAA=[
 "Marcha / paro del A/A desde el AO: pulsadores MARCHA (verde) y PARADA (rojo) → CBTH X3:32 / 33 (común 24 V en X3:31) → PCA.",
 "Selector de avión NB / WB / 1T (Jumbo) del AO → CBTH X3:34 / 35 / 36: comprobar que llega 24 V a la borna de la posición elegida.",
 "Selector REFRIGERACIÓN / CALEFACCIÓN del AO: modo de la PCA (frío o calor). No aparece en el regletero X3 del CBTH: ver RC-019.",
 "Manguera del A/A: ENROLLAR / DESENROLLAR del AO → CBTH X3:43 / 44 (común X3:42). Pilotos MANGUERA RECOGIDA y COMPLETAMENTE EXTENDIDA (azules).",
 "Bloqueos de la PBB por el A/A: máquina A/A (CBTH X61:11 → E-A2 borna 4.4) y carrito A/A (X61:12 → E-A2 borna 5.1). Con la manguera fuera o la máquina en marcha la PBB no traslada.",
 "Seta EMERGENCIA del AO: para el A/A por CBTH X3:25-26 (y la guía de atraque por X3:27-28 y la pasarela por X3:29-30).",
 "Piloto PCA SERVICIO / ALARMA del AO: estado de la PCA. Alarma → mirar el display del PLC Omron de la PCA (hojas 8-12 del plano AAA)."];
const HZ=[
 "Cable del 400 Hz: pulsadores ENROLLAR / DESENROLLAR del AO (bloque 400Hz). Con el conector INSERTADO en el avión el AO no recoge: recoger con el botón IN del conector + desbloqueo en el AO.",
 "Bloqueos de la PBB por el 400 Hz: convertidor en servicio (CBTH X61:14 → E-A2 borna 6.1) y conector al 90 % (X61:15 → E-A2 borna 5.4); en el CBTH llegan desde X3:40 y X3:39.",
 "Pilotos 400Hz SERVICIO / ALARMA del AO: estado del convertidor (CBTH X1: activado, servicio, mantenimiento, anomalía; hoja 8).",
 "Selector DESBLOQUEO «400Hz-PBB-PCA» del AO → X3:38 → X61:13 → E-A3 borna 2.1: deja retirar la PBB con el 400 Hz bloqueando, solo con el cable recogido."];
function mete(){const S=window.SIS;if(!S)return false;const add=(t,o)=>{if(!S[t]||S[t].some(x=>x.ao))return;S[t].push(o)};
 add("PAS",{ao:1,s:"Armario AO y CBTH (bloqueos de servicios auxiliares)",f:[11],c:PAS});
 add("AAA",{ao:1,s:"Armario AO: mandos del A/A y manguera",f:[],c:AAA});
 add("HZ",{ao:1,s:"Armario AO: 400 Hz",f:[],c:HZ});return true}
if(!mete()){let n=0;const t=setInterval(()=>{if(mete()||++n>40)clearInterval(t)},250)}
})();
