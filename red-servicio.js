/* ===== v1387 · SERVICIO (transcrito de los planos rev. J, folios 16, 19, 23, 25, 90) =====
   Circuitos auxiliares de 230 V: iluminación, enchufes, cámara, foco y la 2ª barra de tierras. Poco peso para las
   averías de movimiento, pero completan el netlist. Todos cuelgan de la distribución monofásica (E-X60/E-Q150, folio 18).
   «Según esquema rev. J» hasta timbrar en campo.

   · Folio 16 «Barra de tierras E-X91»: 2ª barra de tierras, alimentada de E-X90, que reparte PE a cabina, frenos,
     megafonía, 24 VDC, PLC, sistema hidráulico, Magelis y entradas safety.
   · Folio 19 «Iluminación túnel interior y escalera»: automático E-Q10 → contactores E-K10/E-K18 → borneros
     E-X51/IT-X51 → luminarias (escalera SS-E1, túnel IT-E1/IT-E1X.2/IT-E2/IT-E2.1).
   · Folio 23 «Enchufes»: automático E-Q12 → diferencial E-Q13 (16 A 30 mA) → enchufes de túnel (IT-X1), armario
     principal (E-X1/E-X2), pupitre (P-X1/P-X2), elevación (H-X1/H-X2) y línea telefónica (H-H3).
   · Folio 25 «Cámara de vídeo»: automático E-Q15.1 → E-Q14 → contactor E-K14 → toma exterior pupitre P-X3 (cámara).
   · Folio 90 «Foco Cotelo»: dimmer DALI P-U3 (de las salidas del pupitre, P-X92) → foco Cotelo C-COT1. */
window.RED_EXTRA=(window.RED_EXTRA||[]).concat([
 /* --- folio 16 · 2ª barra de tierras E-X91 --- */
 {f:16,from:"E-X90",  to:"E-X91",   hilo:"16",color:"GNYE",desc:"barra de tierras E-X90 → 2ª barra de tierras E-X91"},
 {f:16,from:"E-X91",  to:"E-A5",    hilo:"PE",color:"GNYE",desc:"E-X91 → PE de las entradas de seguridad E-A5"},
 {f:16,from:"E-X91",  to:"E-V3",    hilo:"PE",color:"GNYE",desc:"E-X91 → PE de la fuente de 24 VDC E-V3"},
 /* --- folio 19 · iluminación túnel interior y escalera --- */
 {f:19,from:"E-Q10",  to:"E-K10",   hilo:"162",color:"BN",desc:"automático E-Q10 → contactor de iluminación E-K10"},
 {f:19,from:"E-Q10",  to:"E-K18",   hilo:"57", color:"BN",desc:"automático E-Q10 → contactor de iluminación de escalera E-K18"},
 {f:19,from:"E-K18",  to:"SS-E1",   hilo:"162/58",color:"",desc:"E-K18 → luminaria de la escalera de servicio SS-E1"},
 {f:19,from:"E-K10",  to:"E-X51",   hilo:"60", color:"BN",desc:"E-K10 → bornero de iluminación E-X51"},
 {f:19,from:"E-X51",  to:"IT-X51",  hilo:"58/60",color:"",desc:"E-X51 → bornero de iluminación del túnel IT-X51"},
 {f:19,from:"IT-X51", to:"IT-E1",   hilo:"",color:"",   desc:"IT-X51 → luminaria 1 del túnel interior IT-E1 (y IT-E1X.2, IT-E2, IT-E2.1)"},
 /* --- folio 23 · enchufes --- */
 {f:23,from:"E-X60",  to:"E-Q12",   hilo:"39/40",color:"",desc:"230 V (de E-X60/E-Q150) → automático de enchufes E-Q12"},
 {f:23,from:"E-Q12",  to:"E-Q13",   hilo:"39/40",color:"",desc:"E-Q12 → diferencial de enchufes E-Q13 (1P+N 16 A 30 mA)"},
 {f:23,from:"E-Q13",  to:"IT-X1",   hilo:"89/90",color:"",desc:"E-Q13 → enchufe del túnel interior IT-X1"},
 {f:23,from:"E-Q13",  to:"E-X1",    hilo:"89/90",color:"",desc:"E-Q13 → enchufe del armario principal E-X1 (y E-X2)"},
 {f:23,from:"E-Q13",  to:"P-X1",    hilo:"89/90",color:"",desc:"E-Q13 → enchufe del armario del pupitre P-X1 (y P-X2 exterior)"},
 {f:23,from:"E-Q13",  to:"H-X1",    hilo:"89/90",color:"",desc:"E-Q13 → enchufe de elevación H-X1 (y H-X2)"},
 {f:23,from:"E-Q13",  to:"H-H3",    hilo:"89/90",color:"",desc:"E-Q13 → línea telefónica H-H3"},
 /* --- folio 25 · cámara de vídeo --- */
 {f:25,from:"E-X60",  to:"E-Q15.1", hilo:"39/40",color:"",desc:"230 V (de E-X60/E-Q150) → automático E-Q15.1"},
 {f:25,from:"E-Q15.1",to:"E-Q14",   hilo:"39/40",color:"",desc:"E-Q15.1 → automático de la cámara E-Q14 (2P 6 A)"},
 {f:25,from:"E-Q14",  to:"E-K14",   hilo:"76/77",color:"",desc:"E-Q14 → contactor de la cámara E-K14"},
 {f:25,from:"E-K14",  to:"P-X3",    hilo:"78/79",color:"",desc:"E-K14 → toma exterior del pupitre P-X3 (cámara de vídeo)"},
 /* --- folio 90 · foco Cotelo (dimmer DALI) --- */
 {f:90,from:"P-X92",  to:"P-U3",    hilo:"658",color:"RD",desc:"salidas del pupitre (P-X92) → dimmer LED DALI P-U3 (DLD1248-4CV)"},
 {f:90,from:"P-U3",   to:"C-COT1",  hilo:"659/660/661/662/663",color:"",desc:"dimmer P-U3 → foco Cotelo C-COT1 (24 VDC, bajo cabina)"}
]);
