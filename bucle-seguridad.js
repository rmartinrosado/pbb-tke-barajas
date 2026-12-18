/* ===== v1342 · v1346 · «📏 MEDIR LA RUTA» DEL BUCLE DE SEGURIDAD (hasta el CBTH) =====
   Para la línea de seguridades (011 · 013 · 024 · 065) SIN componente indicado en la Magelis (pauta-seguridades.js) el bucle no se
   abre por accionamiento de seguridades sino por un CABLE desconectado (validado en campo: PBB 586, 18/12/2026, vena 9 de ECBTH-W
   suelta en CBTH-X61:9). Pestañas, en orden de eficacia:
     1 · Timbrado CBTH ↔ pasarela: manguera ECBTH-W, vena 9 E-X61:9 ↔ CBTH-X61:9 y vena 8 CBTH-X61:8 ↔ E-X61:8 (≈0 Ω).
     2 · 24 V origen → destino: E-A8 UT2 → E-X61:9 → CBTH-X61:9 → CBTH-X61:8 → E-X61:8 → … → E-A8 4.1, borna a borna.
     3 · Alimentación 24 V: hilo 613 (E-X68:6) y 0 V hilo 205 (E-X68:2).
   No se proponen componentes. Los recorridos salen del cableado verificado (window.CABLEADO → window.safetyCadena).
   · window.pbbBucleRutas(i) → rutas en el formato de medir-ruta.js ([] si no aplica). ===== */
(function(){
  "use strict";
  const MODS=["E-A8","E-A9","E-A10"];
  const aplica=i=>{try{if(!window.pbbPautaSegInfo)return false;const D=window.pbbDiag?window.pbbDiag(i):null;
    const al=((D&&D.alarmas)||[]).map(a=>a.cod+" "+a.txt).join("\n")+"\n"+String(i.alMag||"")+"\n"+[].concat(i.alCod||[]).join(" ");
    return window.pbbPautaSegInfo(al,"").sinElemento}catch(_){return false}};
  const plc=id=>{try{return (PLC||[]).find(m=>m.id==id)}catch(_){return null}};
  /* LED k.j de la tabla PLC → entrada (2k-2+j).1 */
  function leds(){const out=[];MODS.forEach(id=>{const m=plc(id);if(!m)return;(m.m||[]).forEach((mod,k)=>(mod||[]).forEach((l,j)=>{
      const n=k*2+j+1,b=n+".1",d=String(l[0]||"").replace(/\s*\(.*$/,"").slice(0,70),r=l[1];if(r===2||/^Reserva/i.test(d))return;
      const cond=/MANUAL|AUTO|REMOTO/i.test(d)?" con el selector como esté la PBB (AUTO/MANUAL, LOCAL/REMOTO)":"";
      out.push({mod:id,b,d,reposo:r,cond})}))});return out}
  const pto=n=>window.safetyPunto?window.safetyPunto(n):`${n.r}${n.b?":"+n.b:""}`;
  function rutaEntrada(mod,b,d){const c=window.safetyCadena&&window.safetyCadena(mod,b,true);if(!c||!c.L||c.L.length<2)return null;
    const p=c.L.map((n,j)=>({nodo:`${pto(n)}${n.d&&n.tipo!="bor"?" · "+n.d:""}${n.via?" · "+n.via:""}`.slice(0,150),p:pto(n),f:n.f,
      e:n.tipo=="fin"?"0 V":"≈24 V con el bucle cerrado",x:j?`Entre «${pto(c.L[j-1])}» y «${pto(n)}»${n.via?" ("+n.via+")":""}: hilo suelto, borna floja o conector; si es un elemento de campo, su contacto abierto.`:"Origen de los 24 V (salida de test UT del módulo o hilo 613): si no hay tensión, alimentación del módulo o E-Q30.4."}));
    return {mod,S:{id:`${mod}-${b}`,t:`${mod} ${b} · ${d.slice(0,28)}`,led:b,r:"Recorrido verificado (seguridades.js) desde el origen de los 24 V hasta la entrada.",p}}}
  window.pbbBucleRutas=function(i){if(!i||!aplica(i))return [];const R=[],L=leds();
    const kOf=(r,pp)=>"ruta:"+r.S.id+":"+(pp.nodo||pp.p).slice(0,40);
    /* v1346 (validado en campo, PBB 586, 18/12/2026): sin componente accionado = CABLE desconectado. 1º timbrado de la manguera
       CBTH ↔ pasarela (ECBTH-W); 2º 24 V borna a borna de origen a destino. No se revisan componentes. */
    R.push({mod:"ECBTH-W",S:{id:"BUCLE-TIMBRE",t:"1 · Timbrado CBTH ↔ pasarela",r:"Sin tensión y con la PBB segura: continuidad de cada vena de la manguera ECBTH-W de borna a borna (≈0 Ω). Tira suavemente de cada hilo y reaprieta. Caso real PBB 586: vena 9 (hilo 181) suelta en CBTH-X61:9.",p:[
      {p:"E-X61:9",nodo:"E-X61:9 ↔ CBTH-X61:9 · vena 9 (hilo 181)",e:"≈0 Ω",x:"Sin continuidad o con mal contacto: vena 9 suelta o borna floja en E-X61:9 o CBTH-X61:9. Reconectar y apretar."},
      {p:"CBTH-X61:8",nodo:"CBTH-X61:8 ↔ E-X61:8 · vena 8",e:"≈0 Ω",x:"Sin continuidad o con mal contacto: vena 8 suelta o borna floja en CBTH-X61:8 o E-X61:8. Reconectar y apretar."}]}});
    const s=rutaEntrada("E-A8","4.1","Trayectoria 24 V");
    if(s){s.S.t="2 · 24 V origen → destino";s.S.r="Con tensión, contra el 0 V del armario E (E-X68:2): ≈24 V en cada borna, de E-A8 UT2 (origen) a E-A8 4.1 (destino), pasando por el CBTH. El corte está entre la última borna con 24 V y la primera sin tensión.";R.push(s)}
    R.push({mod:"E-Q30.4",S:{id:"BUCLE-ALIM",t:"3 · Alimentación 24 V",r:"Solo si no hay 24 V ni en el origen: alimentación de 24 V del armario E.",p:[
      {p:"E-X68:6",nodo:"E-X68:6 · hilo 613 (+24 V de seguridades)",e:"≈24 V",x:"Hilo 613 suelto o borna floja entre E-Q30.4 y E-X68:6."},
      {p:"E-X68:2",nodo:"E-X68:2 · hilo 205 (0 V)",e:"0 V",x:"Tensión en el 0 V: común 205 cortado."}]}});
    return R};
})();
