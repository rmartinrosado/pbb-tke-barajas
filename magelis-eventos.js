/* v1181 · ADVERTENCIAS / EVENTOS DE LA HMI MAGELIS que NO están en el manual RCS (MAX Automate F8-690.0312-51).
   Documento vivo: se añaden a medida que se ven en campo (foto de la Magelis + estado real de la PBB).
   · Se suman al catálogo de alarmas (RCS_AL) como «evento HMI», para que la búsqueda y el agente los conozcan.
   · La lectura de la foto de la Magelis (SOS) NO los analiza como avería: salen como «estado de operación».
   · Documento de consulta: Planos › Advertencias_HMI_Magelis.pdf (tools/plc-pdf/magelis_eventos.py). */
(function(){"use strict";
const MAG_EV=[
 {c:"289",t:"Llavín remoto",est:"normal",
  sig:"Selector de llave (llavín) en posición REMOTO: la pasarela queda habilitada para el mando desde el puesto remoto.",
  acc:"Ninguna. Es un evento de estado, no una avería.",
  campo:"06/12/2026 19:20:23, junto con 290 a la misma hora. PBB operativa, en remoto y conectada al avión. Estado OK.",foto:"magelis_eventos_2026-12-07.jpg"},
 {c:"290",t:"Comunicación Operate Local",est:"normal",
  sig:"Evento de comunicación del modo «Operate Local» (texto literal de la Magelis). Aparece con el paso a remoto (289), a la misma hora.",
  acc:"Ninguna con la PBB operativa. Si coincide con pérdida de mando remoto, revisar las ALARMAS de la tabla superior (no este evento).",
  campo:"06/12/2026 19:20:23, junto con 289. PBB operativa, en remoto y conectada al avión. Estado OK."},
 {c:"300",t:"Señal retirada PBB",est:"normal",
  sig:"Registro de la señal de retirada de la pasarela (maniobra de retirada).",
  acc:"Ninguna. Evento de maniobra normal.",
  campo:"06/12/2026 20:27:37. PBB operativa, en remoto y conectada al avión. Estado OK."},
 {c:"307",t:"Máquina off remoto",est:"normal",
  sig:"La pasarela («máquina») está APAGADA desde el puesto remoto (orden de apagado o PBB en reposo en remoto). «Máquina» es la PBB, no la máquina de aire.",
  acc:"Ninguna si la PBB está en reposo. Para trabajar con ella, encenderla desde el remoto o pasar a LOCAL con el selector CP-S16. Si no arranca, revisar las ALARMAS de la tabla superior (no este aviso).",
  campo:"Visto el 07/12/2026 en la barra inferior de la Magelis (aviso con 4 eventos). En esa pantalla el reloj de la HMI marcaba el año 2000: la fecha y hora de los eventos de esa Magelis no son fiables.",foto:"magelis_307_2026-12-07.jpg"},
 {c:"309",t:"Máquina auto remoto",est:"normal",
  sig:"La pasarela («máquina») trabaja en automático desde el puesto remoto.",
  acc:"Ninguna. Estado de operación normal.",
  campo:"07/12/2026 00:35:25. PBB operativa, en remoto y conectada al avión. Estado OK."}
];
const nrm=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
window.MAG_EV=MAG_EV;
window.magEvento=c=>MAG_EV.find(e=>e.c===String(c||"").replace(/^0+(?=\d{3})/,"").padStart(3,"0"))||null;
/* fila leída de la foto ({cod,texto}) o código: ¿es un evento de estado normal de la HMI? */
window.magEvNormal=f=>{if(!f)return false;const c=typeof f=="object"?String(f.cod||""):String(f);const t=nrm(typeof f=="object"?f.texto:"");
 const e=MAG_EV.find(x=>x.est==="normal"&&(x.c===c.trim()||(t&&t.includes(nrm(x.t)))));return !!e};
/* catálogo de alarmas: se añaden como evento HMI (familia advertencias, grupo informativo) si no están */
function suma(){const A=window.RCS_AL;if(!Array.isArray(A))return false;
 MAG_EV.forEach(e=>{if(A.some(x=>x.c===e.c))return;const r={c:e.c,t:e.t+" · evento HMI (estado normal, no está en el manual RCS)",f:"W",g:"inf",hmi:1,
  n:nrm(e.t+" evento hmi magelis estado normal "+e.sig)};
  const k=A.findIndex(x=>/^\d+$/.test(x.c)&&+x.c>+e.c);if(k<0){const j=A.findIndex(x=>/^R/.test(x.c));A.splice(j<0?A.length:j,0,r)}else A.splice(k,0,r)});
 return true}
if(!suma()){let n=0;const t=setInterval(()=>{if(suma()||++n>40)clearInterval(t)},500)}
})();
