/* ===== v1374 · GRAFO ELÉCTRICO + MOTOR DE PROPAGACIÓN =====
   Unifica todo el netlist de la PWA (window.CABLEADO · trazado del esquema rev. J, con correcciones y la variante 507)
   en UN SOLO GRAFO: los nodos son entradas del PLC, bornas de bornero y componentes de campo; las aristas son los HILOS
   que los unen (con nº de hilo, color y folio). Así quedan ENLAZADOS todos los borneros y componentes que aparecen en el
   cableado, y las cadenas que comparten una borna quedan conectadas entre sí.

   MOTOR DE PROPAGACIÓN / LOCALIZADOR DE CORTE (window.pbbCorte):
   Una cadena de seguridad es una SERIE: con todo cerrado hay 24 V en cada punto hasta la entrada del PLC. Si un contacto
   abre, del corte hacia la entrada del PLC se pierden los 24 V. Dadas las MEDIDAS del técnico (24 V / 0 V en los puntos
   que haya medido), el motor localiza el CORTE entre el último punto con 24 V y el primero con 0 V, y propone la SIGUIENTE
   medida (bisección) para acotarlo. Es un modelo de ayuda sobre el esquema: lo que no esté en el netlist, lo dice.
   Cobertura honesta en window.pbbGrafoCobertura: llegar al 99% de toda la máquina exige seguir completando el netlist
   (circuitos de servicio y potencia que aún no están como datos); el motor ya está listo para consumir ese dato cuando entre. */
(function(){"use strict";
 const C=()=>(typeof window.CABLEADO=="object"&&window.CABLEADO)||null;
 const cond=v=>(v&&v.h?("hilo "+v.h+(v.c?" "+v.c:"")):"");
 /* etiqueta de un nodo del recorrido */
 function lab(x,e,i){if(i===0)return "PLC "+e.m+" "+e.b;
  const t=(x.t||"").replace(/^\+/,"");return t+(x.p?":"+x.p:"")+(x.d?" · "+x.d:"")}
 function tipoNodo(x,i){if(i===0)return "plc";if(x.k==="B")return "bornero";return "componente"}

 let G=null; /* {nodos:Map(id→{id,tipo,label,folios:Set,comp,borna,cadenas:Set,adj:Map(id→{hilos:Set,folio})}), cadenas:Map(key→[nodeIds])} */
 function nodoId(x,e,i){if(i===0)return "PLC|"+e.m+"|"+e.b;const t=(x.t||"").replace(/^\+/,"");return t+(x.k==="B"&&x.p?(":"+x.p):"")}
 function construye(){const c=C();const nodos=new Map(),cadenas=new Map();if(!c){G={nodos,cadenas};return G}
  Object.keys(c).forEach(key=>{const e=c[key];const n=(e.n||[]).filter(x=>x&&x.t);
   const seq=[{__plc:1}].concat(n);const ids=[];
   seq.forEach((x,i)=>{const id=i===0?nodoId(null,e,0):nodoId(x,e,i);ids.push(id);
    let nd=nodos.get(id);if(!nd){const tp=i===0?"plc":tipoNodo(x,i);
     /* nivel semántico: físico (bornas/hilos), funcional (componentes de campo que actúan), lógico (E/S del PLC y su canal/alarma) */
     const nivel=tp==="plc"?"logico":tp==="componente"?"funcional":"fisico";
     nd={id,tipo:tp,nivel,label:i===0?lab(null,e,0):lab(x,e,i),
      comp:i===0?e.m:((x.t||"").replace(/^\+/,"")),borna:i===0?e.b:(x.k==="B"?x.p:""),folios:new Set(),cadenas:new Set(),adj:new Map()};nodos.set(id,nd)}
    if(i===0&&e.f)nd.folios.add(e.f);else if(x&&x.f)nd.folios.add(x.f);
    nd.cadenas.add(key);
    if(i>0){const prev=ids[i-1],hil=(x.v||[]).map(cond).filter(Boolean);
     link(nodos,prev,id,hil,x.f||e.f);link(nodos,id,prev,hil,x.f||e.f)}});
   cadenas.set(key,ids)});
  /* v1376: aristas transcritas de los planos que NO están en CABLEADO (fuente de 24 V, potencia, servicio…) · red-fuente.js y futuros.
     Cada entrada {from,to,hilo,color,f,desc} añade nodos (si faltan) y una arista bidireccional con su hilo y folio. */
  const EX=Array.isArray(window.RED_EXTRA)?window.RED_EXTRA:[];
  EX.forEach(e=>{if(!e||!e.from||!e.to)return;[e.from,e.to].forEach(id=>{if(!nodos.has(id)){
    const niv=/^[A-Z]+-X/.test(id)?"fisico":/^[A-Z]+-(K|Q|V|S|U|F|R)/.test(id)?"funcional":"fisico";
    const tp=niv=="funcional"?"componente":"bornero";
    nodos.set(id,{id,tipo:tp,nivel:niv,label:id,comp:id.split(":")[0],borna:id.split(":")[1]||"",folios:new Set(),cadenas:new Set(),adj:new Map()})}});
   const a=nodos.get(e.from),b=nodos.get(e.to);if(e.f){a.folios.add(e.f);b.folios.add(e.f)}
   const h=e.hilo?["hilo "+e.hilo+(e.color?" "+e.color:"")]:[];
   link(nodos,e.from,e.to,h,e.f);link(nodos,e.to,e.from,h,e.f)});
  G={nodos,cadenas};return G}
 function link(nodos,a,b,hilos,folio){const na=nodos.get(a);if(!na)return;let ar=na.adj.get(b);if(!ar){ar={hilos:new Set(),folio};na.adj.set(b,ar)}hilos.forEach(h=>ar.hilos.add(h))}
 function grafo(){if(!G)construye();return G}
 window.pbbGrafoRecarga=()=>{G=null;return grafo().nodos.size};

 /* ---- API de grafo ---- */
 window.pbbGrafo=()=>{const g=grafo();let aristas=0,comp=0,born=0,plc=0;const fol=new Set();const niv={fisico:0,funcional:0,logico:0};
  g.nodos.forEach(n=>{aristas+=n.adj.size;n.folios.forEach(f=>fol.add(f));if(n.tipo=="componente")comp++;else if(n.tipo=="bornero")born++;else if(n.tipo=="plc")plc++;if(niv[n.nivel]!=null)niv[n.nivel]++});
  return {nodos:g.nodos.size,aristas:Math.round(aristas/2),cadenas:g.cadenas.size,componentes:comp,borneros:born,entradasPLC:plc,folios:fol.size,niveles:niv}};
 window.pbbGrafoNodo=id=>{const g=grafo();const n=g.nodos.get(id);if(!n)return null;
  return {id:n.id,tipo:n.tipo,nivel:n.nivel,label:n.label,folios:[...n.folios].sort((a,b)=>a-b),cadenas:[...n.cadenas],
   vecinos:[...n.adj].map(([k,v])=>({id:k,hilos:[...v.hilos],folio:v.folio}))}};
 /* folios presentes en el grafo (para la cobertura) */
 window.pbbGrafoFolios=()=>{const g=grafo();const f=new Set();g.nodos.forEach(n=>n.folios.forEach(x=>f.add(x)));return [...f].sort((a,b)=>a-b)};
 /* buscar nodos por id o etiqueta (para el explorador) */
 window.pbbGrafoBuscar=(q,lim)=>{const g=grafo();const s=String(q||"").toUpperCase().trim();if(!s)return [];const out=[];
  for(const n of g.nodos.values()){if(n.id.toUpperCase().includes(s)||(n.label||"").toUpperCase().includes(s)){
   out.push({id:n.id,label:n.label,tipo:n.tipo,nivel:n.nivel,folios:[...n.folios].sort((a,b)=>a-b),vecinos:n.adj.size});if(out.length>=(lim||40))break}}
  return out};
 /* RECORRIDO SEMÁNTICO BIDIRECCIONAL Y MULTIPÁGINA: camino más corto entre dos nodos por las aristas (hilos),
    cruzando cadenas y folios (una borna compartida enlaza páginas distintas). Devuelve la secuencia de nodos y los folios que atraviesa. */
 window.pbbGrafoCamino=(aId,bId)=>{const g=grafo();if(!g.nodos.has(aId)||!g.nodos.has(bId))return null;
  const prev=new Map([[aId,null]]),q=[aId];while(q.length){const u=q.shift();if(u===bId)break;
   const nu=g.nodos.get(u);nu.adj.forEach((ar,v)=>{if(!prev.has(v)){prev.set(v,u);q.push(v)}})}
  if(!prev.has(bId))return null;const path=[];for(let x=bId;x!=null;x=prev.get(x))path.unshift(x);
  const fol=new Set();path.forEach(id=>g.nodos.get(id).folios.forEach(f=>fol.add(f)));
  return {nodos:path.map(id=>{const n=g.nodos.get(id);return {id,label:n.label,nivel:n.nivel,folios:[...n.folios]}}),folios:[...fol].sort((a,b)=>a-b),saltos:path.length-1}};
 /* nodos ordenados (PLC → elemento) de una cadena, con etiqueta */
 window.pbbGrafoCadena=key=>{const g=grafo();const ids=g.cadenas.get(key);if(!ids)return null;
  return ids.map((id,i)=>{const n=g.nodos.get(id);const prev=i>0?g.nodos.get(ids[i-1]):null;
   const hil=prev?[...(prev.adj.get(id)||{hilos:new Set()}).hilos]:[];
   return {i,id,label:n?n.label:id,tipo:n?n.tipo:"",hilo:hil.join(" + ")}})};

 /* ---- MOTOR DE PROPAGACIÓN / LOCALIZADOR DE CORTE ----
    medidas: objeto {i: "v"|"0"} por índice de nodo (0 = entrada del PLC), o {label:"v"} ; "v"=24V, "0"=0V, ausente=no medido.
    Devuelve el tramo del corte, la siguiente medida que lo acota y el estado por nodo. */
 window.pbbCorte=function(key,medidas){const cad=window.pbbGrafoCadena(key);if(!cad)return {error:"cadena no encontrada en el netlist"};
  medidas=medidas||{};
  const m=cad.map((nd,i)=>{let v=medidas[i];if(v==null)v=medidas[nd.label];return v==null?null:(/^v|24/i.test(String(v))?"v":"0")});
  const V=[],Z=[];m.forEach((x,i)=>{if(x=="v")V.push(i);else if(x=="0")Z.push(i)});
  const mid=(a,bb)=>{for(let i=Math.min(a,bb)+1;i<Math.max(a,bb);i++)if(m[i]==null)return i;return -1};
  const sugiere=i=>i<0||m[i]!=null?null:{i,label:cad[i].label,medir:"Medir 24 V entre "+cad[i].label+" y 0 V (hilo 205) · esperado ≈24 V si el tramo está sano"};
  let corte=null,siguiente=null,confianza="baja";
  if(V.length&&Z.length){
   /* pareja 24V/0V más cercana: el corte (contacto o hilo abierto) está en el tramo entre ambas */
   let bv=V[0],bz=Z[0],best=1e9;V.forEach(v=>Z.forEach(z=>{if(Math.abs(v-z)<best){best=Math.abs(v-z);bv=v;bz=z}}));
   const a=Math.min(bv,bz),bb=Math.max(bv,bz);
   if(best==1){corte={a:cad[bv],b:cad[bz],hilo:cad[bb].hilo};confianza="alta"}
   else{corte={a:cad[bv],b:cad[bz],hilo:cad[bb].hilo,nota:"tramo acotado; afinar con la siguiente medida"};confianza="media";siguiente=sugiere(mid(a,bb))}
  }else if(Z.length&&!V.length){
   corte={a:null,b:cad[Z[0]],hilo:cad[0].hilo,nota:"sin 24 V en ningún punto medido: el corte está aguas arriba (alimentación de seguridades · hilo 613 → E-X68:6 → E-A5, o el retorno de la cadena)"};
   confianza="media";const far=cad.length-1;siguiente=sugiere(m[far]==null?far:mid(Z[0],far))
  }else if(V.length&&!Z.length){
   /* hay 24V pero la entrada del PLC no ve tensión (alarma): el corte está más allá de lo medido */
   const far=V.indexOf(cad.length-1)>=0?0:cad.length-1;siguiente=sugiere(m[far]==null?far:mid(V[V.length-1],0))
  }else{siguiente=sugiere(Math.floor((cad.length-1)/2))}
  const medidos=m.filter(x=>x!=null).length;
  return {cadena:key,nodos:cad.length,medidos,
   corte:corte?{entre:[corte.a?corte.a.label:"(alimentación)",corte.b.label],hilo:corte.hilo||"",nota:corte.nota||""}:null,
   siguiente,confianza,
   estado:cad.map((nd,i)=>({i,label:nd.label,hilo:nd.hilo,medida:m[i]==null?"—":(m[i]=="v"?"24 V":"0 V"),esperado:"24 V (cerrado)"}))}};

 /* cobertura honesta del grafo (qué hay y qué falta para el 99%) */
 window.pbbGrafoCobertura=()=>{const g=window.pbbGrafo();
  return Object.assign({},g,{
   nota:"El grafo cubre las cadenas de E/S del PLC trazadas del esquema rev. J (armario y pupitre). Para acercarse al 99% de toda la máquina faltan por incorporar al netlist los circuitos de servicio y la potencia que aún no están como datos (iluminación, enchufes, focos, gálibos, distribución 400 V/SAI). El motor ya los recorrería en cuanto entren."})};
})();
