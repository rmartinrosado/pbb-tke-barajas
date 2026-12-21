/* ===== v1386 · PUPITRE / RCC (transcrito de los planos rev. J, folios 38 y 43) =====
   El pupitre (puesto remoto de conducción) ya tenía su botonera y selectores en el netlist CABLEADO (folios 71, 72, 80).
   Aquí se suman dos piezas que faltaban:

   · Folio 38 «Alimentación 24 VDC pupitre»: la fuente (vía P-X51, folio 29) llega al bloque P-Q30.0 y de ahí se reparte
     a la cabecera del PLC del pupitre (P-Q30.1, fusible 2 A) y a sus entradas/salidas (P-Q30.2, fusible 10 A).
   · Folio 43 «Paradas de emergencia»: el LAZO DE SETAS en serie. Las tres setas —seta pupitre CP-S5, seta izquierda de
     elevación H-S3 y seta derecha H-S4— van en serie (contactos NC) entre el bornero E-X61 (que entra al módulo de
     seguridad E-A8) y vuelta. Si se pulsa cualquiera, o se rompe un hilo del lazo, E-A8 cae y abren E-K0/E-K0.1 → se
     corta la potencia. Es una de las causas más típicas de «máquina parada».
   «Según esquema rev. J» hasta timbrar en campo. */
window.RED_EXTRA=(window.RED_EXTRA||[]).concat([
 /* --- folio 38 · alimentación 24 VDC del pupitre --- */
 {f:38,from:"P-Q30.0",  to:"P-Q30.1", hilo:"298",color:"RD", desc:"24 V del pupitre (P-Q30.0) → cabecera del PLC del pupitre (P-Q30.1, fusible 2 A)"},
 {f:38,from:"P-Q30.0",  to:"P-Q30.2", hilo:"332",color:"RD", desc:"24 V del pupitre (P-Q30.0) → entradas/salidas del pupitre (P-Q30.2, fusible 10 A)"},
 {f:38,from:"P-Q30.2",  to:"P-Q30.3", hilo:"",   color:"",   desc:"P-Q30.2 → P-Q30.3 (reparto de 24 V del pupitre)"},
 /* --- folio 43 · lazo de setas / paradas de emergencia (en serie → módulo de seguridad E-A8) --- */
 {f:43,from:"E-X61:8",  to:"CP-S5",   hilo:"258",color:"RD", desc:"bornero E-X61:8 (hacia módulo de seguridad E-A8) → seta del pupitre CP-S5 (vía E-X59:13/P-X53:8)"},
 {f:43,from:"CP-S5",    to:"H-S3",    hilo:"356",color:"RD", desc:"seta pupitre CP-S5 → seta izquierda de elevación H-S3 (lazo en serie)"},
 {f:43,from:"H-S3",     to:"H-S4",    hilo:"246",color:"GY", desc:"seta izquierda H-S3 → seta derecha de elevación H-S4 (lazo en serie)"},
 {f:43,from:"H-S4",     to:"E-X61:9", hilo:"181",color:"RD", desc:"seta derecha H-S4 → bornero E-X61:9 (cierra el lazo hacia E-A8)"}
]);
