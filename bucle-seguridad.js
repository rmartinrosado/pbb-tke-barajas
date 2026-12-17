/* ===== v1342 · «📏 MEDIR LA RUTA» DEL BUCLE DE SEGURIDAD COMPLETO (hasta el CBTH) =====
   Para la línea de seguridades (011 · 013 · 024 · 065) SIN elemento indicado en la Magelis (pauta-seguridades.js), las rutas de
   medida no son las de una sola señal: es el bucle entero, en este orden, para encontrar el hilo o la borna que se ha soltado:
     1 · LED del bucle: cada entrada de E-A8 / E-A9 / E-A10 medida en su borna (24 V o 0 V según su estado en reposo, tabla PLC).
         Una entrada fuera de su estado → se añade su pestaña con el recorrido completo (borneros, mangueras, elemento).
     2 · Bobinas E-K0 / E-K0.1: salidas E-A6 3.1 / 4.1 → hilos 616 / 618 → A1 · A2 → hilos 617 / 619 → GND (al rearmar).
     3 · Alimentación: E-Q30.4 → hilo 613 (E-X68:6, +24 V de seguridades), hilo 189 (E-X68:1) y 0 V hilo 205 (E-X68:2).
     4 · Setas → CBTH: E-A8 UT2 → seta del AO en el CBTH (CBTH-X61) → seta del pupitre → setas del hidráulico → E-A8 4.1.
   Los recorridos salen del cableado verificado (window.CABLEADO, seguridades.js → window.safetyCadena).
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
    /* 1 · LED */
    const r1={mod:"E-A8",S:{id:"BUCLE-LED",t:"1 · LED del bucle",lista:true,r:"Mide en la borna de cada entrada contra el 0 V del armario (o mira su LED). La que no esté en su estado en reposo es la cortada.",p:[]}};
    L.forEach(x=>r1.S.p.push({lista:true,nodo:`${x.mod} ${x.b} · ${x.d}`,p:`${x.mod} ${x.b}`,e:(x.reposo?"≈24 V (LED encendido)":"0 V (LED apagado)")+x.cond,
      ruta:`${x.mod} ${x.b}`,x:x.reposo?`Sin 24 V en ${x.mod} ${x.b}: la entrada está abierta. Si la Magelis no da la alarma de su elemento, el corte está en el cable o una borna de su recorrido.`:`Con tensión en ${x.mod} ${x.b} cuando debería estar a 0 V: revisar la entrada y su elemento.`}));
    R.push(r1);
    /* 2 · bobinas */
    R.push({mod:"E-A6",S:{id:"BUCLE-K0",t:"2 · Bobinas E-K0 / E-K0.1",r:"Medir mientras se rearma (pulsar rearme). E-A6 solo activa las salidas con todas las entradas safety cerradas.",p:[
      {p:"E-A6 3.1",nodo:"E-A6 3.1 (OUT1_Ch1) · LED encendido al rearmar",e:"≈24 V al rearmar",x:"Sin 24 V y LED apagado: la CPU safety no da la salida → falta alguna entrada (pestaña 1) o el rearme."},
      {p:"E-K0 A1",nodo:"E-K0 A1 · hilo 616",e:"≈24 V al rearmar",x:"24 V en E-A6 3.1 y no en A1: hilo 616 suelto o borna floja."},
      {p:"E-K0 A2",nodo:"E-K0 A2 · hilo 617 → E-A6 GND",e:"0 V",x:"Tensión en A2: el 0 V (hilo 617 a E-A6 3.3) está cortado. Con 24 V en A1 y 0 V en A2 y sin entrar: bobina o contactor."},
      {p:"E-A6 4.1",nodo:"E-A6 4.1 (OUT1_Ch2) · LED encendido al rearmar",e:"≈24 V al rearmar",x:"Sin 24 V y LED apagado: la CPU safety no da la salida (como 3.1)."},
      {p:"E-K0.1 A1",nodo:"E-K0.1 A1 · hilo 618",e:"≈24 V al rearmar",x:"24 V en E-A6 4.1 y no en A1: hilo 618 suelto o borna floja."},
      {p:"E-K0.1 A2",nodo:"E-K0.1 A2 · hilo 619 → E-A6 GND",e:"0 V",x:"Tensión en A2: el 0 V (hilo 619 a E-A6 4.3) está cortado."},
      {p:"E-A0 1.1",nodo:"E-A0 1.1 · hilo 250 (estado E-K0, NC 21-22 desde 189)",e:"0 V con E-K0 dentro",x:"Retorno al PLC: con E-K0 dentro debe abrir; si no cambia, hilo 250 o contacto 21-22."}]}});
    /* 3 · alimentación */
    R.push({mod:"E-Q30.4",S:{id:"BUCLE-ALIM",t:"3 · Alimentación 24 V",r:"Fuente de 24 V del armario E: E-Q30.4 (8 A) alimenta el +24 V de seguridades (hilo 613).",p:[
      {p:"E-Q30.4",nodo:"E-Q30.4 · salida (8 A)",e:"≈24 V",x:"Sin tensión: E-Q30.4 disparado o fuente de 24 V."},
      {p:"E-X68:6",nodo:"E-X68:6 · hilo 613 (+24 V seguridades)",e:"≈24 V",x:"Hilo 613 entre E-Q30.4 y E-X68:6: suelto o borna floja (alimenta las entradas de 613)."},
      {p:"E-X68:1",nodo:"E-X68:1 · hilo 189 (+24 V común de entradas, E-Q30.3)",e:"≈24 V",x:"Sin 24 V: E-Q30.3 o hilo 189 (alimenta el retorno de E-K0 a E-A0 1.1 y el relé E-U5)."},
      {p:"E-X68:2",nodo:"E-X68:2 · hilo 205 (0 V)",e:"0 V",x:"Tensión en el 0 V: común 205 cortado."}]}});
    /* 4 · setas hasta el CBTH */
    const s=rutaEntrada("E-A8","4.1","Setas → CBTH");if(s){s.S.t="4 · Setas → CBTH";s.S.r="E-A8 UT2 → seta del AO en el CBTH (CBTH-X61:9 → 8) → pupitre → hidráulico → E-A8 4.1. Medir cada borna contra 0 V.";R.push(s)}
    /* 5 · entradas en rojo de la pestaña 1 */
    const M=new Map((i.medidas||[]).filter(m=>m&&m.k).map(m=>[m.k,m]));
    r1.S.p.filter(pp=>{const m=M.get(kOf(r1,pp));return m&&m.ok===false}).slice(0,2).forEach(pp=>{const [mod,b]=pp.p.split(" ");
      if(mod=="E-A8"&&b=="4.1")return;const x=rutaEntrada(mod,b,pp.nodo.split(" · ")[1]||"");if(x){x.S.t=pp.p;R.push(x)}});
    return R};
})();
