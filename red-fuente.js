/* ===== v1376 · FUENTE DE ALIMENTACIÓN 24 VDC (transcrito de los planos rev. J, folio 29) =====
   Esquema general T87911031210ES rev. J · folio 29 «FUENTE DE ALIMENTACIÓN 24VDC».
   Este folio NO estaba en el netlist (CABLEADO cubre los folios 52–88). Es el ORIGEN del 24 V del que depende
   toda la línea de seguridades, así que es la pieza «aguas arriba» que le faltaba al grafo.

   Cadena: 230 V (ECBTH-W3 desde CBTH-X12) → seccionador E-S0.1 → bornero E-X66 → magnetotérmico E-Q22 →
   fuente +E-V3 (230 V / 10 A / 24 V, AC→DC) → magnetotérmico principal E-Q30 → distribución +24 V (hilo 204 RD) /
   0 V (hilo 205 WH). El 0 V (205) llega a E-X68:2 (común que ya está en el grafo) → enlaza la fuente con el resto.
   Solo se transcribe lo que figura EN el folio 29; el reparto a E-X68:1 (+24 V, hilo 189) es de otro folio y se añadirá
   cuando se transcriba. «Según esquema rev. J» hasta timbrar en campo. */
window.RED_EXTRA=(window.RED_EXTRA||[]).concat([
 {f:29,from:"E-S0.1",  to:"E-X66:1", hilo:"1",  color:"BN",desc:"230 V · seccionador E-S0.1 → bornero E-X66:1"},
 {f:29,from:"E-X66:1", to:"E-Q22",   hilo:"1",  color:"BN",desc:"E-X66:1 → magnetotérmico E-Q22 (2P 3A C10KA)"},
 {f:29,from:"E-Q22",   to:"E-V3",    hilo:"165",color:"BN",desc:"E-Q22 → entrada AC de la fuente E-V3"},
 {f:29,from:"E-V3",    to:"E-Q30",   hilo:"206",color:"RD",desc:"salida +24 V de E-V3 → magnetotérmico E-Q30 (2P 10A C10KA)"},
 {f:29,from:"E-Q30",   to:"E-V3",    hilo:"207",color:"WH",desc:"retorno 0 V E-Q30 → E-V3"},
 {f:29,from:"E-Q30",   to:"E-Q30.0", hilo:"204",color:"RD",desc:"+24 V (204) → distribución E-Q30.0 (PS) del armario principal"},
 {f:29,from:"E-Q30",   to:"E-X68:2", hilo:"205",color:"WH",desc:"0 V (205) → E-X68:2 (común 0 V del armario) · enlaza con el resto del grafo"},
 {f:29,from:"E-Q30",   to:"P-Q30.0", hilo:"204",color:"RD",desc:"+24 V (204) → distribución P-Q30.0 del pupitre (por EP-W1/P-X51)"}
]);
