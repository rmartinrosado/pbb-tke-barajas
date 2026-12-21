/* ===== v1388 · PLAN DE TIMBRADO EN CAMPO =====
   Unifica en UNA sola lista priorizada todas las comprobaciones de campo necesarias para pasar el netlist de «según
   esquema rev. J» a «confirmado» y alcanzar el 99 % real:
     1) las 29 cadenas de la línea de seguridades (de red-seguridad.js), con sus pasos de medida;
     2) las revisiones de campo pendientes (RC-xxx de docs/revisiones-campo.json), repartidas por zona —NO se obvian:
        son justo los puntos donde el esquema es dudoso, así que entran como comprobaciones prioritarias;
     3) chequeos sintetizados de potencia, motores y servicio (puntos clave del grafo).
   Cada ítem se marca ✅ confirmado / ⚠️ discrepancia / ↺ pendiente (se guarda en el móvil). La cobertura real = ítems
   confirmados / total. Las cadenas ya validadas en campo (reglas TKE) arrancan como confirmadas.
   Es seguimiento y guía de medida; la medida la hace el técnico con el polímetro sobre la pasarela. */
(function(){
 const K="pbbTimbradoEstado";
 let RC=null, RCpend=[];

 function leeEstado(){try{return JSON.parse(localStorage.getItem(K)||"{}")}catch(_){return{}}}
 function grabaEstado(e){try{localStorage.setItem(K,JSON.stringify(e))}catch(_){}}

 /* --- carga de las RC (fetch del mismo JSON que usa Campo) --- */
 async function cargaRC(){
  if(RC)return RC;
  try{const r=await fetch("docs/revisiones-campo.json?v="+(window.__APPV||Date.now()),{cache:"no-cache"});
   if(r.ok){const j=await r.json();RC=Array.isArray(j)?j:[]}}catch(_){RC=[]}
  RC=RC||[];
  RCpend=RC.filter(x=>(x.estado||"")!=="confirmada");
  return RC;
 }

 /* clasifica una RC en una zona del plan: primero por su MÓDULO (la señal más fiable), luego por el texto a comprobar.
    El campo «nota» se deja fuera a propósito: arrastra palabras de otras zonas y ensucia la clasificación. */
 function zonaRC(rc){
  const mod=(rc.modulo||"").toUpperCase();
  const txt=((rc.comprobar||"")+" "+(rc.borna||"")).toUpperCase();
  const mt=mod+" "+txt;
  /* 1) seguridades: módulos safety y lazos/elementos de seguridad */
  if(/E-A8|E-A9|E-A10|H-X51|CAJA BORDE|CON-ELEV|T-CON10/.test(mod))return "seg";
  if(/BUMPER|ANTIATRAP|\bBORDE|\bSETA|ZAPATA|PORT[OÓ]N|L[AÁ]SER|E-U5|OK RETIRAD|ANTIVUELCO/.test(mt))return "seg";
  /* 2) maniobra: válvulas (E-A1) y E/S del pupitre (P-A5/P-A6) */
  if(/E-A1|P-A5|P-A6/.test(mod))return "man";
  if(/V[AÁ]LVUL|SUBIR|BAJAR|SUBIDA|BAJADA|HANDLING|MANIOBRA/.test(txt))return "man";
  /* 3) rótulos / documentación: etiquetas de mandos y regletas (AO, ACR) */
  if(/\bAO\b|\bACR\b/.test(mod))return "doc";
  if(/ROTUL|RÓTUL|ETIQUET|REGLET/.test(txt)&&!/MEDIR|24 ?V|TENSI/.test(txt))return "doc";
  /* 4) potencia: armario CBTH / acometida */
  if(/CBTH|ACOMETIDA/.test(mt))return "pot";
  /* 5) servicio */
  if(/SERVICIO|ENCHUFE|ILUMINAC/.test(mt))return "srv";
  return "man";
 }

 /* --- chequeos sintetizados (no vienen de RC ni de cadenas): puntos clave del grafo --- */
 function sinteticos(){
  return {
   pot:[
    {id:"pot-fuente", t:"24 V de la fuente", punto:"E-V3 (salida 24 VDC) y E-Q30.3 → E-X68:1 (hilo 189, +24 V común)",
     cond:"Máquina con tensión, interruptores E-S0/E-S0.1 cerrados", esp:"24 V ±5 % (22,8–25,2 V · criterio TKE)"},
    {id:"pot-400", t:"400 V en el distriblock E-X72", punto:"E-X72 entre L1-L2, L2-L3 y L1-L3",
     cond:"Acometida presente y contactor de seguridad E-K0 cerrado (sin alarma de seguridad)", esp:"≈400 V entre fases"},
    {id:"pot-k0", t:"Cierre del contactor de seguridad E-K0", punto:"Entrada E-S0 (6/4/2) vs salida E-K0 (2/T1·4/T2·6/T3) → E-X72",
     cond:"Línea de seguridades cerrada", esp:"Con E-K0 cerrado, la tensión pasa de E-S0 a E-X72; si no, se corta la potencia"},
    {id:"pot-var", t:"Entrada de los variadores", punto:"E-U1 y E-U2 (L1/L2/L3), tras el guardamotor E-Q1 y el contactor E-K1",
     cond:"E-K1 cerrado (orden de traslación)", esp:"≈400 V entre fases en la entrada del variador"},
    {id:"pot-mono", t:"Monofásica por E-K0.1", punto:"E-Q150 → E-K0.1 (51/52) → E-Q4 (motores capota/cabina)",
     cond:"Línea de seguridades cerrada (E-K0.1 cerrado)", esp:"≈230 V; si E-K0.1 abre, caen capota, portón, suelo y cabina"}
   ],
   mot:[
    {id:"mot-tras", t:"Motores de traslación T-M1 / T-M2", punto:"Bornes U/V/W de T-M1 (variador E-U1) y T-M2 (E-U2)",
     cond:"Al dar traslación izquierda/derecha", esp:"Tensión de salida del variador en los tres bornes; consumo equilibrado"},
    {id:"mot-cap", t:"Motores de capota C-M4 / C-M4.1", punto:"Bornes de C-M4 (E-K41/42) y C-M4.1 (E-K43/44), vía E-X57/C-X51",
     cond:"Al abrir/cerrar la capota (dosel)", esp:"≈230 V en marcha; invierte fases al cambiar de sentido"},
    {id:"mot-port", t:"Portón C-M6 y suelo basculante C-M5", punto:"C-M6 (E-K81/2) y C-M5 (P-K71/2)",
     cond:"Al accionar portón / suelo", esp:"≈230 V en marcha"},
    {id:"mot-cab", t:"Giro cabina C-M1 y brazo autonivelador C-M2", punto:"C-M1 (P-K61/2) y C-M2 (P-K51/2), vía P-X55",
     cond:"Al girar cabina / nivelar", esp:"Tensión trifásica en marcha"},
    {id:"mot-bomba", t:"Bomba hidráulica H-M1", punto:"Bornes de H-M1, tras E-Q3 → E-K3, vía E-X56/H-X52",
     cond:"Con la bomba en marcha", esp:"≈400 V trifásica; consumo según placa (11,4 A)"}
   ],
   srv:[
    {id:"srv-ilum", t:"Iluminación de túnel y escalera", punto:"Salida de E-K10/E-K18 en E-X51/IT-X51 → luminarias",
     cond:"Con la iluminación encendida", esp:"≈230 V; encienden las luminarias SS-E1/IT-E1…"},
    {id:"srv-ench", t:"Enchufes", punto:"Enchufes IT-X1 / E-X1 / P-X1 / H-X1, tras el diferencial E-Q13",
     cond:"En reposo", esp:"≈230 V; el diferencial E-Q13 no salta"}
   ]
  };
 }

 /* --- construye el plan completo (array de grupos, cada uno con items) --- */
 function construye(){
  const est=leeEstado();
  const S=sinteticos();
  const seg=(window.pbbRedSeg?window.pbbRedSeg():[])||[];
  const ordenSeg=["Setas de emergencia","Finales de carrera","Antiatrapamiento","Bordes / bumpers","Portón","Zapata","Línea general","Alimentación 24 V seguridades","Otros de seguridad","Bypass de seguridades"];

  const marca=(id,def)=>est[id]&&est[id].st?est[id].st:(def||"pend");
  const nota=id=>est[id]&&est[id].nota||"";

  /* ítems de las cadenas de seguridad */
  const itemsSeg=[];
  seg.sort((a,b)=>(ordenSeg.indexOf(a.grupo)-ordenSeg.indexOf(b.grupo)));
  seg.forEach(c=>{
   const id="cad:"+c.clave;
   const def=c.conf==="validado"?"ok":"pend";
   itemsSeg.push({id,origen:"cadena",conf:c.conf,grupo:c.grupo,clave:c.clave,
    t:c.elem,st:marca(id,def),nota:nota(id)});
  });
  /* + RC de seguridad */
  RCpend.filter(r=>zonaRC(r)==="seg").forEach(r=>{
   const id="rc:"+r.id;
   itemsSeg.push({id,origen:"RC",rc:r.id,grupo:"Revisión de campo",
    t:(r.comprobar||r.nota||r.id),punto:(r.modulo||"")+(r.borna?" "+r.borna:""),
    st:marca(id,"pend"),nota:nota(id)});
  });

  const zonaItems=(zona,syn)=>{
   const out=[];
   (syn||[]).forEach(x=>{const id="syn:"+x.id;out.push({id,origen:"síntesis",t:x.t,punto:x.punto,cond:x.cond,esp:x.esp,st:marca(id,"pend"),nota:nota(id)})});
   RCpend.filter(r=>zonaRC(r)===zona).forEach(r=>{const id="rc:"+r.id;out.push({id,origen:"RC",rc:r.id,t:(r.comprobar||r.nota||r.id),punto:(r.modulo||"")+(r.borna?" "+r.borna:""),st:marca(id,"pend"),nota:nota(id)})});
   return out;
  };

  return [
   {id:"seg",t:"1 · Seguridades",sub:"Crítico · bloquea el paso a producción (setas, finales de carrera, antiatrapamientos, bordes/bumpers, portón, zapata, línea general)",items:itemsSeg},
   {id:"man",t:"2 · Maniobra, válvulas y pupitre",sub:"Entradas de maniobra E-A1 (válvulas subir/bajar) y E/S del pupitre P-A5/P-A6",items:zonaItems("man",null)},
   {id:"pot",t:"3 · Potencia (400 V / SAI)",sub:"Acometida, contactores de seguridad E-K0/E-K0.1, distriblock y variadores",items:zonaItems("pot",S.pot)},
   {id:"mot",t:"4 · Motores",sub:"Tensión y consumo en los bornes de cada motor al dar su movimiento",items:zonaItems("mot",S.mot)},
   {id:"srv",t:"5 · Servicio",sub:"Iluminación, enchufes y tomas",items:zonaItems("srv",S.srv)},
   {id:"doc",t:"6 · Rótulos y documentación",sub:"Etiquetas de regletas y mandos (CBTH, AO, ACR): cotejo visual, no medida",items:zonaItems("doc",null)}
  ];
 }

 /* --- API pública --- */
 window.pbbTimbrado=()=>construye();
 window.pbbTimbradoCarga=cargaRC;

 window.pbbTimbradoCobertura=()=>{
  const P=construye();let tot=0,ok=0,disc=0;
  P.forEach(g=>g.items.forEach(it=>{tot++;if(it.st==="ok")ok++;else if(it.st==="disc")disc++}));
  return {total:tot,confirmados:ok,discrepancias:disc,pendientes:tot-ok-disc,pct:tot?Math.round(100*ok/tot):0,
   porGrupo:P.map(g=>({id:g.id,t:g.t,n:g.items.length,ok:g.items.filter(i=>i.st==="ok").length,disc:g.items.filter(i=>i.st==="disc").length}))};
 };

 window.pbbTimbradoMarca=(id,st,nota)=>{
  const e=leeEstado();
  if(st==="pend"&&!nota){delete e[id]}
  else{e[id]={st,nota:(nota||(e[id]&&e[id].nota)||""),fecha:new Date().toISOString().slice(0,16).replace("T"," ")}}
  grabaEstado(e);return window.pbbTimbradoCobertura();
 };

 /* texto de apoyo para el agente/IA: estado del timbrado y lo pendiente crítico */
 window.pbbTimbradoCtx=()=>{
  const c=window.pbbTimbradoCobertura();
  const seg=c.porGrupo.find(g=>g.id==="seg")||{n:0,ok:0};
  return "TIMBRADO EN CAMPO: "+c.confirmados+"/"+c.total+" confirmados ("+c.pct+"%), "+c.discrepancias+" discrepancias. "+
   "Seguridades: "+seg.ok+"/"+seg.n+" confirmadas. Lo no confirmado está «según esquema rev. J», pendiente de timbrar.";
 };
})();
