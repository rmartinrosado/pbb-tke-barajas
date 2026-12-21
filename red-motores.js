/* ===== v1385 · MOTORES (transcrito de los planos rev. J, folios 26, 27, 32, 33, 34, 35) =====
   Cargas finales de cada movimiento, aguas abajo de los variadores, guardamotores y contactores ya en el grafo.
   Todo «según esquema rev. J» hasta timbrar en campo.

   · Folio 32 «Motor traslación izquierdo»: variador E-U1 → motor T-M1 (3~ 5,5 kW, cable ETR-W1).
   · Folio 33 «Motor traslación derecho»:   variador E-U2 → motor T-M2 (3~ 5,5 kW, cable ETR-W2).
   · Folio 26 «Motores capota»: monofásica (de E-K0.1) → guardamotores E-Q4 / E-Q4.1 → contactores inversores
     E-K41/42 y E-K43/44 → motores capota izdo/dcho C-M4 / C-M4.1 (1~ 0,5 kW). Capota = dosel; FC C-S15/C-S16.
   · Folio 27 «Motor portón / suelo basculante»: portón enrollable C-M6 (E-Q8 → E-K81/2) y suelo basculante C-M5
     (P-Q7 → P-K71/2), ambos del bus monofásico de E-K0.1.
   · Folio 34 «Bomba hidráulica & motores cabina»: guardamotor E-Q3 → contactor E-K3 → motor bomba hidráulica H-M1
     (3~ 5,5 kW); y E-Q40 → bornero P-X52 (reparto a los motores de cabina del folio 35).
   · Folio 35 «Motores trifásicos cabina»: P-X52 → P-Q6 → P-K61/2 → motor giro cabina C-M1 (3~ 0,55 kW);
     y P-X52 → P-Q5 → P-K51/2 → motor brazo autonivelador C-M2 (3~ 0,2 A). */
window.RED_EXTRA=(window.RED_EXTRA||[]).concat([
 /* --- folios 32 / 33 · motores de traslación (desde los variadores) --- */
 {f:32,from:"E-U1",  to:"T-M1",   hilo:"126/127/128",color:"",desc:"variador E-U1 → motor de traslación izquierdo T-M1 (3~ 5,5 kW, cable ETR-W1)"},
 {f:33,from:"E-U2",  to:"T-M2",   hilo:"126/127/128",color:"",desc:"variador E-U2 → motor de traslación derecho T-M2 (3~ 5,5 kW, cable ETR-W2)"},
 /* --- folio 26 · motores de capota (dosel), monofásicos reversibles --- */
 {f:26,from:"E-Q4",  to:"E-K41",  hilo:"98/87", color:"",  desc:"guardamotor E-Q4 → contactor inversor E-K41/42 (capota izquierda)"},
 {f:26,from:"E-K41", to:"C-M4",   hilo:"104/105/106",color:"",desc:"E-K41/42 → motor capota izquierdo C-M4 (1~ 0,5 kW, vía E-X57/C-X51)"},
 {f:26,from:"E-K0.1",to:"E-Q4.1", hilo:"51/52", color:"",  desc:"bus monofásico de E-K0.1 → guardamotor E-Q4.1 (capota derecha)"},
 {f:26,from:"E-Q4.1",to:"E-K43",  hilo:"88/92", color:"",  desc:"guardamotor E-Q4.1 → contactor inversor E-K43/44 (capota derecha)"},
 {f:26,from:"E-K43", to:"C-M4.1", hilo:"107/108/109",color:"",desc:"E-K43/44 → motor capota derecho C-M4.1 (1~ 0,5 kW)"},
 /* --- folio 27 · portón enrollable y suelo basculante --- */
 {f:27,from:"E-K0.1",to:"E-Q8",   hilo:"51/52", color:"",  desc:"bus monofásico de E-K0.1 → guardamotor E-Q8 (portón enrollable)"},
 {f:27,from:"E-Q8",  to:"E-K81",  hilo:"93/95", color:"",  desc:"guardamotor E-Q8 → contactor inversor E-K81/2 (portón)"},
 {f:27,from:"E-K81", to:"C-M6",   hilo:"101/102/103",color:"",desc:"E-K81/2 → motor portón enrollable C-M6 (1~ 0,24 kW, vía E-X57/C-X51)"},
 {f:27,from:"E-K0.1",to:"P-Q7",   hilo:"51/52", color:"",  desc:"bus monofásico de E-K0.1 (vía E-X59/P-X51) → guardamotor P-Q7 (suelo basculante)"},
 {f:27,from:"P-Q7",  to:"P-K71",  hilo:"83/85", color:"",  desc:"guardamotor P-Q7 → contactor inversor P-K71/2 (suelo basculante)"},
 {f:27,from:"P-K71", to:"C-M5",   hilo:"96/97/99/100",color:"",desc:"P-K71/2 → motor suelo basculante C-M5 (1~ 0,3 kW, vía P-X55/C-X55)"},
 /* --- folio 34 · bomba hidráulica (trifásica) + reparto a cabina --- */
 {f:34,from:"E-Q3",  to:"E-K3",   hilo:"141/142/144",color:"",desc:"guardamotor E-Q3 → contactor E-K3 (bomba hidráulica)"},
 {f:34,from:"E-K3",  to:"H-M1",   hilo:"140/143/145",color:"",desc:"E-K3 → motor bomba hidráulica H-M1 (3~ 5,5 kW, vía E-X56/H-X52)"},
 {f:34,from:"E-Q40", to:"P-X52",  hilo:"137/138/139",color:"",desc:"E-Q40 → bornero P-X52 (reparto a los motores trifásicos de cabina, folio 35)"},
 /* --- folio 35 · motores trifásicos de cabina --- */
 {f:35,from:"P-X52", to:"P-Q6",   hilo:"137/138/139",color:"",desc:"P-X52 → guardamotor P-Q6 (giro cabina)"},
 {f:35,from:"P-Q6",  to:"P-K61",  hilo:"146/147/148",color:"",desc:"guardamotor P-Q6 → contactor inversor P-K61/2 (giro cabina)"},
 {f:35,from:"P-K61", to:"C-M1",   hilo:"503/504/505",color:"",desc:"P-K61/2 → motor giro cabina C-M1 (3~ 0,55 kW, vía P-X55)"},
 {f:35,from:"P-X52", to:"P-Q5",   hilo:"137/138/139",color:"",desc:"P-X52 → guardamotor P-Q5 (brazo autonivelador)"},
 {f:35,from:"P-Q5",  to:"P-K51",  hilo:"149/151/153",color:"",desc:"guardamotor P-Q5 → contactor inversor P-K51/2 (brazo autonivelador)"},
 {f:35,from:"P-K51", to:"C-M2",   hilo:"150/152/154",color:"",desc:"P-K51/2 → motor brazo autonivelador C-M2 (3~ 0,2 A, vía P-X55)"}
]);
