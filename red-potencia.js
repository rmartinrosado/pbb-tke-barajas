/* ===== v1383 · POTENCIA 400 V / SAI (transcrito de los planos rev. J, folios 9, 13, 31) =====
   Esquema general T87911031210ES rev. J. Espina dorsal de la potencia, desde la acometida hasta los variadores:

   · Folio 9  «ALIMENTACIÓN PASARELA DESDE CBTH»: acometida 400 V 3F+PE (CBTH L1/L2/L3 → filtro CBTH-Z0 → bornero
     CBTH-X11 → interruptor general E-S0) y alimentación SAI 220 V (CBTH L1/N → CBTH-X12 → E-S0.1 y E-X66). El lado SAI
     SUELDA con la fuente (E-S0.1 y E-X66 ya están en el grafo, folio 29).
   · Folio 13 «DISTRIBUIDOR DE TENSIÓN 1»: E-S0 → polos de potencia del contactor de seguridad E-K0 (1/L1·3/L2·5/L3 →
     2/T1·4/T2·6/T3, hilos 30/31/32) → distriblock E-X72. SUELDA con E-K0 (ya en el grafo). Así, si E-K0 no cierra, no
     hay potencia aguas abajo.
   · Folio 31 «ALIMENTACIÓN VARIADORES»: E-X72 → guardamotor E-Q1 → contactor variadores E-K1 (hilos 117/118/119) →
     variadores E-U1 y E-U2 (hilos 110/120/121). SUELDA con E-K1 (ya en el grafo). Lado SAI: E-Q25 (folio 29) → E-Q26 →
     E-K26 → E-U1/E-U2.
   «Según esquema rev. J» hasta timbrar en campo. */
window.RED_EXTRA=(window.RED_EXTRA||[]).concat([
 /* --- folio 9 · acometida 400 V + SAI --- */
 {f:9, from:"CBTH",     to:"CBTH-Z0",  hilo:"2/4/6", color:"",  desc:"acometida 400 V 3F (L1/L2/L3) → filtro CBTH-Z0"},
 {f:9, from:"CBTH-Z0",  to:"CBTH-X11", hilo:"2/4/6", color:"",  desc:"filtro CBTH-Z0 → bornero CBTH-X11"},
 {f:9, from:"CBTH-X11", to:"E-S0",     hilo:"2/4/6", color:"",  desc:"400 V → interruptor general E-S0 (folio 13)"},
 {f:9, from:"CBTH",     to:"CBTH-X12", hilo:"9/10",  color:"",  desc:"SAI 220 V (L1/N) → bornero CBTH-X12"},
 {f:9, from:"CBTH-X12", to:"E-S0.1",   hilo:"9/10",  color:"",  desc:"SAI 220 V → interruptor E-S0.1 (suelda con la fuente, folio 29)"},
 {f:9, from:"CBTH-X12", to:"E-X66:3",  hilo:"PE",    color:"GNYE",desc:"PE del SAI → E-X66:3 (folio 29)"},
 /* --- folio 13 · distribuidor de tensión 1 (E-S0 → E-K0 potencia → E-X72) --- */
 {f:13,from:"E-S0",     to:"E-K0",     hilo:"6/4/2", color:"",  desc:"E-S0 → polos de potencia del contactor de seguridad E-K0 (1/L1·3/L2·5/L3)"},
 {f:13,from:"E-K0",     to:"E-X72",    hilo:"30/31/32",color:"",desc:"E-K0 (2/T1·4/T2·6/T3) → distriblock E-X72 (L1·L2·L3)"},
 {f:13,from:"E-S0",     to:"E-Q15",    hilo:"6/4/2", color:"",  desc:"E-S0 → hacia transformador (E-Q15)"},
 {f:13,from:"E-S0",     to:"E-X90:1",  hilo:"PE",    color:"GNYE",desc:"PE → barra de tierras E-X90 (folio 15)"},
 /* --- folio 31 · alimentación variadores (E-X72 → E-Q1 → E-K1 → E-U1/E-U2) --- */
 {f:31,from:"E-X72",    to:"E-Q1",     hilo:"30/31/32",color:"",desc:"E-X72 → guardamotor E-Q1 (GV2-ME 20-25A) de los variadores de traslación"},
 {f:31,from:"E-Q1",     to:"E-K1",     hilo:"117/118/119",color:"",desc:"E-Q1 → polos de potencia del contactor de variadores E-K1"},
 {f:31,from:"E-K1",     to:"E-U1",     hilo:"110/121/120",color:"",desc:"E-K1 → variador E-U1 (traslación izquierdo, folio 32)"},
 {f:31,from:"E-K1",     to:"E-U2",     hilo:"110/121/120",color:"",desc:"E-K1 → variador E-U2 (traslación derecho, folio 33)"},
 {f:31,from:"E-Q25",    to:"E-Q26",    hilo:"1/10",  color:"",  desc:"SAI (E-Q25, folio 29) → magnetotérmico E-Q26 (2P 16A)"},
 {f:31,from:"E-Q26",    to:"E-K26",    hilo:"122/124",color:"", desc:"E-Q26 → contactor E-K26"},
 {f:31,from:"E-K26",    to:"E-U1",     hilo:"110/121",color:"", desc:"E-K26 → alimentación de control de los variadores E-U1/E-U2"},
 {f:31,from:"E-K26",    to:"E-U2",     hilo:"110/121",color:"", desc:"E-K26 → alimentación de control de los variadores E-U2"},
 /* --- folio 14 · distriblock E-X72: reparto a las cargas de potencia --- */
 {f:14,from:"E-X72",    to:"E-Q40",    hilo:"30/31/32",color:"",desc:"distriblock E-X72 → E-Q40 (motores trifásicos de cabina, folio 34)"},
 {f:14,from:"E-X72",    to:"E-Q3",     hilo:"30/31/32",color:"",desc:"distriblock E-X72 → E-Q3 (bomba hidráulica, folio 34)"},
 /* --- folio 15 · barra de tierras E-X90 (punto estrella de PE) --- */
 {f:15,from:"E-X90",    to:"E-U1",     hilo:"PE",    color:"GNYE",desc:"barra de tierras E-X90 → PE del variador izdo E-U1"},
 {f:15,from:"E-X90",    to:"E-U2",     hilo:"PE",    color:"GNYE",desc:"barra de tierras E-X90 → PE del variador dcho E-U2"},
 {f:15,from:"E-X90",    to:"E-X91",    hilo:"PE",    color:"GNYE",desc:"barra de tierras E-X90 → E-X91 (reparto de tierras, folio 16)"},
 {f:15,from:"E-X90",    to:"E-X1",     hilo:"PE",    color:"GNYE",desc:"barra de tierras E-X90 → PE de enchufes E-X1"},
 {f:15,from:"E-X90",    to:"E-F19",    hilo:"PE",    color:"GNYE",desc:"barra de tierras E-X90 → PE del protector de sobretensiones E-F19"},
 /* --- folio 18 · alimentación monofásica (E-X60 → E-Q150 → automáticos / E-K0.1 → motores cabina) --- */
 {f:18,from:"E-X60",    to:"E-Q150",   hilo:"34/7",  color:"",  desc:"230 V monofásica (de E-X60, folio 17) → magnetotérmico E-Q150 (2P 16A)"},
 {f:18,from:"E-Q150",   to:"E-Q10",    hilo:"39/40", color:"",  desc:"E-Q150 → hacia automáticos (E-Q10, folio 19)"},
 {f:18,from:"E-Q150",   to:"E-K0.1",   hilo:"39/40", color:"",  desc:"E-Q150 → polos de potencia del contactor de seguridad secundario E-K0.1"},
 {f:18,from:"E-K0.1",   to:"E-Q4",     hilo:"51/52", color:"",  desc:"E-K0.1 → hacia motores de cabina (E-Q4, folio 26)"}
]);
