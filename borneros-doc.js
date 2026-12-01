/* v1071: BORNAS QUE FALTABAN EN LOS BORNEROS (revisión del 01/12/2026 sobre el texto del esquema rev. J, folios 10-96).
   Los datos del simulador salían de las cadenas de E/S del PLC; los circuitos de servicio (iluminación, enchufes, focos, gálibos,
   lunetas, capota, portón, suelo basculante, motores de cabina, bomba, frenos, megafonía, señales al CBTH, flash, semáforo…) no pasan
   por ningún módulo y sus bornas salían «sin conexión». Aquí se añaden con lo que dice el folio.
   · Solo se añade una borna si NO tiene ya datos (CABLEADO rev. J o BOR_ST): nunca pisa lo que ya estaba.
   · En las mangueras de conductores numerados el conductor = la borna en los dos extremos (EP-W1, EC-W1, EET-W1, EH-W2, EP-W4, EMT-W1…).
   · «revisar en campo» = el texto del plano no deja seguro el orden exacto de las bornas del grupo (ver docs/revisiones-campo.json).
   Formato BOR_ST: [regletero, borna, lo que llega, lo que sale, función y destino, tensión, folio] */
(function(){
"use strict";
if(window.ES507||!window.BOR_ST)return;
const RV=" · revisar en campo";
const R=[];
const P=(t,b,lle,sal,fn,ten,f,rev)=>R.push(["+"+t,String(b),lle,sal,fn+(rev?RV:""),ten,f]);
/* manguera numerada entre dos borneros: misma borna y conductor en los dos extremos */
const M=(a,b,man,n,hilo,fn,ten,f,dest,rev)=>{P(a,n,hilo||"—",man+" · "+n+" → "+b+":"+n,fn,ten,f,rev);P(b,n,man+" · "+n+" desde "+a+":"+n,dest||"—",fn,ten,f,rev)};

/* ---- ARMARIO E ↔ PUPITRE · EP-W1 (E-X59 ↔ P-X51) ---- */
M("E-X59","P-X51","EP-W1",3,"hilo 89 BN (E-Q13)","Enchufes del pupitre P-X1 (armario) y P-X2 (exterior): fase","230 V F-N",23,"P-X1 / P-X2 (U)");
M("E-X59","P-X51","EP-W1",4,"hilo 90 BU","Enchufes del pupitre P-X1 / P-X2: neutro","0 V (neutro)",23,"P-X1 / P-X2 (N)");
M("E-X59","P-X51","EP-W1",5,"hilo 54 BN (E-Q15.1 / E-K15)","Focos de cabina (exterior y bajos C-E7 / C-E8 / C-E9): fase","230 V F-N",24,"P-W4 / P-W5 · BK",1);
M("E-X59","P-X51","EP-W1",6,"hilo 56 BU","Focos de cabina: neutro","0 V (neutro)",24,"P-W4 / P-W5 · BU",1);
M("E-X59","P-X51","EP-W1",7,"hilo 298 RD (relé E-K60.1)","Luz flash bajo cabina C-H1 (+)","24 V con el flash activo",46,"P-W2 · BN → C-H1 (+)");
M("E-X59","P-X51","EP-W1",8,"hilo 205 WH","Luz flash bajo cabina C-H1 (−)","0 V",46,"P-W2 · BU → C-H1 (−)");
M("E-X59","P-X51","EP-W1",16,"hilo 64 BN","Reloj P-A2 / suelo térmico de cabina (P-Q11): fase","230 V F-N",22,"P-Q11 → reloj y regulador SECAL",1);
M("E-X59","P-X51","EP-W1",17,"hilo 65 BU","Reloj / suelo térmico: neutro","0 V (neutro)",22,"P-Q11",1);
M("E-X59","P-X51","EP-W1",18,"hilo 51 BN","Motor suelo basculante C-M5 (P-Q7 / P-K71/2): fase","230 V F-N",27,"P-Q7",1);
M("E-X59","P-X51","EP-W1",19,"hilo 52 BU","Motor suelo basculante C-M5: neutro","0 V (neutro)",27,"P-Q7",1);
M("E-X59","P-X51","EP-W1",20,"hilo 78 BN (E-Q14 / E-K14)","Enchufe exterior del pupitre P-X3: fase","230 V F-N",25,"P-X3 (U)",1);
M("E-X59","P-X51","EP-W1",21,"hilo 79 BU","Enchufe exterior del pupitre P-X3: neutro","0 V (neutro)",25,"P-X3 (N)",1);
M("E-X59","P-X51","EP-W1",22,"hilo 67 BN (E-K60)","Caldeo del pupitre P-E1 (150 W): fase","230 V F-N",21,"P-E1 (L)",1);
M("E-X59","P-X51","EP-W1",23,"hilo 68 BU","Caldeo del pupitre P-E1: neutro","0 V (neutro)",21,"P-E1 (N)",1);

/* ---- ARMARIO E ↔ CABINA · EC-W1 (E-X57 ↔ C-X51) ---- */
M("E-X57","C-X51","EC-W1",4,"hilo 185 BN (E-Q17.1 / E-K17)","Lunetas térmicas de cabina C-E1 (100 W) y C-E2 (200 W): fase","230 V F-N",28,"C-W5 / C-W6 · BN");
M("E-X57","C-X51","EC-W1",5,"hilo 188 BU","Lunetas térmicas C-E1 / C-E2: neutro","0 V (neutro)",28,"C-W5 / C-W6 · BU");
M("E-X57","C-X51","EC-W1",6,"hilo 61 BN (E-Q10.1 / E-K10)","Iluminación de cabina C-E4: fase","230 V F-N",20,"C-W8 → C-E4",1);
M("E-X57","C-X51","EC-W1",7,"hilo 62 BN","Iluminación de cabina C-E4: fase de emergencia / 2º circuito","230 V F-N",20,"C-W8 → C-E4",1);
M("E-X57","C-X51","EC-W1",8,"hilo 63 BU","Iluminación de cabina C-E4: neutro","0 V (neutro)",20,"C-W8 · BU → C-E4",1);
[9,10,11,12,13,14].forEach(n=>M("E-X57","C-X51","EC-W1",n,"","Motores de capota C-M4 (izq.) y C-M4.1 (dcha.), 230 V vía E-Q4 / E-K41/42 y E-Q4.1 / E-K43/44: sentidos y neutro","230 V F-N",26,"C-W10 / C-W10.1 → C-M4 / C-M4.1",1));
[15,16,17].forEach(n=>M("E-X57","C-X51","EC-W1",n,"","Motor del portón enrollable C-M6 (E-Q8 / E-K81/2): subir, bajar y común","230 V F-N",27,"C-W1 → C-M6",1));
M("E-X57","C-X51","EC-W1",18,"hilo 64 BN (E-Q12 / E-K60)","Gálibos de cabina C-H2 (izq.) y C-H3 (dcha.): fase","230 V F-N",21,"C-W3 / C-W4 · BK");
M("E-X57","C-X51","EC-W1",19,"hilo 65 BU","Gálibos de cabina C-H2 / C-H3: neutro","0 V (neutro)",21,"C-W3 / C-W4 · BU");
M("E-X57","C-X51","EC-W1",22,"hilo 54 BN (E-Q15.1 / E-K15)","Focos bajo cabina C-E7 / C-E8 y exterior C-E9: fase","230 V F-N",24,"C-W11 · BK",1);
M("E-X57","C-X51","EC-W1",23,"hilo 56 BU","Focos de cabina: neutro","0 V (neutro)",24,"C-W11 · BU",1);

/* ---- ARMARIO E ↔ TÚNEL EXTERIOR · EET-W1 (E-X54 ↔ ET-X51) ---- */
M("E-X54","ET-X51","EET-W1",5,"hilo 54 BN (E-Q15.1 / E-K15)","Focos bajo túnel ET-E3 / ET-E4 (300 W): fase","230 V F-N",24,"ET-W3 / ET-W4 · BK");
M("E-X54","ET-X51","EET-W1",6,"hilo 56 BU","Focos bajo túnel ET-E3 / ET-E4: neutro","0 V (neutro)",24,"ET-W3 / ET-W4 · BU");

/* ---- ARMARIO E ↔ ELEVACIÓN · EH-W2 (E-X56 ↔ H-X52) ---- */
M("E-X56","H-X52","EH-W2",1,"hilo 157 BN (E-Q25 / E-K0.1)","Frenos de los motores de traslación T-Y1 (izq.) y T-Y2 (dcha.): fase","230 V F-N",30,"H-W19 / H-W20 · 1 → T-Y1 / T-Y2 (L)");
M("E-X56","H-X52","EH-W2",2,"hilo 159 BU","Frenos de traslación T-Y1 / T-Y2: neutro","0 V (neutro)",30,"H-W19 / H-W20 · 2 (N)");
M("E-X56","H-X52","EH-W2",3,"hilo 89 BN (E-Q13)","Enchufes de elevación H-X1 / H-X2: fase","230 V F-N",23,"H-W5 / H-W5.1 · BK");
M("E-X56","H-X52","EH-W2",4,"hilo 90 BU","Enchufes de elevación H-X1 / H-X2: neutro","0 V (neutro)",23,"H-W5 / H-W5.1 · BU");
[5,6,7,8,9,10].forEach(n=>M("E-X56","H-X52","EH-W2",n,"","Motor de la bomba hidráulica H-M1 (5,5 kW, 11,4 A) vía E-Q3 / E-K3: fases U-V-W","400 V entre fases",34,"H-W13 → H-M1",1));
M("E-X56","H-X52","EH-W2",12,"PE GNYE","Tierra (PE) de frenos, enchufes y bomba de elevación","0 V (PE)",30,"PE",1);

/* ---- ARMARIO E ↔ PUPITRE · EP-W4 (E-X68.1 ↔ P-X92.1) ---- */
M("E-X68.1","P-X92.1","EP-W4",10,"","Salidas safety E-A7 (seta VDGS 3.1 / retorno autónomo 4.1) hacia el pupitre","24 V",66,"",1);
M("E-X68.1","P-X92.1","EP-W4",11,"","Salidas safety E-A7 (seta VDGS / retorno autónomo) hacia el pupitre","24 V",66,"",1);
[22,23,24,25].forEach(n=>M("E-X68.1","P-X92.1","EP-W4",n,"","Semáforo en rotonda R-H1 y luz azul bajo cabina C-H5: +24 V (332), 0 V (205) y disparos 713-716 desde P-K68 / P-K69 (P-A2 5.1 / 6.1)","24 V / 0 V",96,"",1));
M("E-X68.1","P-X92.1","EP-W4",26,"","Salida P-A2 (folio 77) hacia el CBTH (CBTH-X61, señal de estado)","24 V",77,"",1);

/* ---- ARMARIO E ↔ TÚNEL INTERIOR · EIT-W10 (E-X70 ↔ IT-X50): cortina fotoeléctrica y semáforo de rotonda ---- */
[1,5].forEach(n=>M("E-X70","IT-X50","EIT-W10",n,"","Cortina fotoeléctrica de rotonda R-B1…R-B4 (+24 V 613, 0 V 205, señales 645 / 646 / 647)","24 V / 0 V",89,"ITR-W1…ITR-W4",1));
[14,15,16,17,18,19,20,21].forEach(n=>M("E-X70","IT-X50","EIT-W10",n,"","Semáforo en rotonda R-H1 (R-CON.M12: BN +, BU −, WH / GY / BK disparos 1-3)","24 V / 0 V",96,"ITR-W200 → R-CON.M12",1));

/* ---- PUPITRE ---- */
P("P-X92",9,"hilo 205 WH","P-W15 / P-W19 · BU","0 V de los sensores «suelo sube» C-B3 / C-B6 (P-A5 1.4 / 2.4)","0 V",85);
P("P-X92",14,"hilo 205 WH","CP-W200 → C-H5 / R-H1 (−)","0 V de la luz azul bajo cabina C-H5 y del semáforo de rotonda","0 V",96,1);
P("P-X92.3",1,"hilo 730 RD (P-K83 / P-K84)","PH-W1 · 1 → H-S11 x1","Luz del pulsador «OK Retirada PBB» H-S11 en elevación (+)","24 V con la luz encendida",88,1);
P("P-X92.3",2,"hilo 205 WH","PH-W1 · 2 → H-S11 x2","Luz del pulsador H-S11 (−)","0 V",88,1);
P("P-X50",3,"hilo 178 RD","P-X60:3 → CBTH-X60:3 (PCBTH-W1)","Señal del reloj P-A2 al CBTH","24 V",22,1);
P("P-X50",4,"hilo 177 RD","P-X60:4 → CBTH-X60:4 (PCBTH-W1)","Señal del reloj P-A2 al CBTH (retorno)","24 V",22,1);
P("C4-X64",2,"hilo 205 WH","P-W24 · BU","0 V del sensor de proximidad C-B22 (P-A5 3.1)","0 V",85,1);

/* ---- BORNEROS QUE NO SALÍAN EN EL SIMULADOR ---- */
/* E-X53: servicios del armario E (megafonía, enchufes, iluminación túnel exterior, cámara, gálibos / reloj) */
P("E-X53",1,"hilo 160 BN (E-Q25 / E-K24)","E-W1 · BK → central de megafonía E-V5","Megafonía: alimentación de la central E-V5 (fase)","230 V F-N",30,1);
P("E-X53",2,"hilo 161 BU","E-W1 · WH","Megafonía: neutro","0 V (neutro)",30,1);
P("E-X53",3,"hilo 89 BN (E-Q13)","IT-W10 / enchufes E-X1 / E-X2","Enchufes del armario principal: fase","230 V F-N",23,1);
P("E-X53",4,"hilo 90 BU","IT-W10 / enchufes","Enchufes del armario principal: neutro","0 V (neutro)",23,1);
P("E-X53",5,"hilo 61 BN (E-Q10.1 / E-K10)","E-W3 · BN → ET-E1.x / ET-E2.1","Iluminación túnel exterior: fase","230 V F-N",20,1);
P("E-X53",6,"hilo 62 BN","E-W3 · GY","Iluminación túnel exterior: 2º circuito","230 V F-N",20,1);
P("E-X53",7,"hilo 63 BU","E-W3 · BU","Iluminación túnel exterior: neutro","0 V (neutro)",20,1);
P("E-X53",8,"hilo 76 BN (E-Q14 / E-K14)","cámara de vídeo","Cámara de vídeo: fase","230 V F-N",25,1);
P("E-X53",9,"hilo 77 BU","cámara de vídeo","Cámara de vídeo: neutro","0 V (neutro)",25,1);
P("E-X53",10,"hilo 64 BN (E-Q12)","→ reloj / suelo térmico (folio 22)","Alimentación de gálibos, caldeos y reloj: fase","230 V F-N",21,1);
P("E-X53",11,"hilo 65 BU","→ reloj / suelo térmico (folio 22)","Alimentación de gálibos, caldeos y reloj: neutro","0 V (neutro)",21,1);
P("E-X53",12,"PE GNYE","E-W3 · GNYE","Tierra de la iluminación del túnel exterior","0 V (PE)",20,1);
/* MT-X51: túnel medio */
P("MT-X51",1,"E-W1 / EMT-W2 · BK","MT-W3 → altavoz MT-B20","Megafonía: altavoz del túnel medio MT-B20","señal de audio",30,1);
P("MT-X51",2,"EMT-W2 · WH","MT-W3 → MT-B20","Megafonía: altavoz del túnel medio (retorno)","señal de audio",30,1);
P("MT-X51",5,"EMT-W1 · 5 (hilo 61)","MT-W2 · BN → MT-E1.x / MT-E2.1","Iluminación túnel medio: fase","230 V F-N",20,1);
P("MT-X51",6,"EMT-W1 · 6 (hilo 62)","MT-W2 · BK","Iluminación túnel medio: 2º circuito","230 V F-N",20,1);
P("MT-X51",7,"EMT-W1 · 7 (hilo 63)","MT-W2 · BU","Iluminación túnel medio: neutro","0 V (neutro)",20,1);
P("MT-X51",12,"EMT-W1 · GNYE","MT-W2 · GNYE","Tierra de la iluminación del túnel medio","0 V (PE)",20,1);
/* IT-X52: megafonía túnel interior */
P("IT-X52",1,"EIT-W2 · BK","IT-W12 / IT-W12.1 → IT-B20 / IT-B21","Megafonía: altavoces del túnel interior IT-B20 / IT-B21","señal de audio",30,1);
P("IT-X52",2,"EIT-W2 · WH","IT-W12 / IT-W12.1","Megafonía: altavoces del túnel interior (retorno)","señal de audio",30,1);
/* E-X78: mando remoto de la central de megafonía desde el pupitre */
P("E-X78",1,"EP-W11 · BN (hilo 171) desde P-X60:8","→ E-V5 REMOTE","Mando remoto de la central de megafonía E-V5","24 V",30,1);
P("E-X78",2,"EP-W11 · BK (hilo 6011) desde P-X60:7","→ E-V5 REMOTE","Mando remoto de la central de megafonía (retorno)","24 V",30,1);
P("E-X78",3,"EP-W11 · pantalla (SH)","—","Pantalla de la manguera EP-W11","0 V (PE)",10,1);
/* P-X55: motores de cabina, suelo basculante y suelo térmico */
[["1","U"],["2","V"],["3","W"]].forEach(([n,f])=>P("P-X55",n,"P-Q5 / P-K51/2 (hilos 149-154)","P-W22 → C-M2 "+f,"Motor del brazo autonivelador C-M2 (0,2 A): fase "+f,"400 V entre fases",35,1));
P("P-X55",4,"PE","P-W22 · GNYE","Tierra del motor del brazo autonivelador C-M2","0 V (PE)",35);
[["5","U1"],["6","V1"],["7","W1"]].forEach(([n,f])=>P("P-X55",n,"P-Q6 / P-K61/2 (hilos 503-505)","P-W7 → C-M1 "+f,"Motor de giro de cabina C-M1 (0,55 kW): fase "+f,"400 V entre fases",35,1));
P("P-X55",8,"PE","P-W7 · GNYE","Tierra del motor de giro de cabina C-M1","0 V (PE)",35);
[9,10,11,12,13].forEach(n=>P("P-X55",n,"P-Q7 / P-K71/2 (hilos 96-100)","P-W11 → C-X55","Motor del suelo basculante C-M5 y condensador P-C1 (subir / bajar, neutro, PE)","230 V F-N",27,1));
P("P-X55",14,"hilo 71 BN","P-W25 / P-W26 → C-R2 / C-R3 (L)","Resistencias del suelo térmico de cabina C-R2 / C-R3: fase (regulador SECAL)","230 V F-N",22,1);
P("P-X55",15,"hilo 72 BU","P-W25 / P-W26 (N)","Resistencias del suelo térmico: neutro","0 V (neutro)",22,1);
P("P-X55",16,"PE GNYE","P-W25 / P-W26 · GNYE","Tierra del suelo térmico","0 V (PE)",22,1);
[["1","RD · hilo 96"],["2","BK · hilo 97"],["3","GNYE · PE"],["4","WH · hilo 100"],["5","OR · hilo 99"]].forEach(([n,c])=>P("C-X55",n,"P-W11 · "+c+" desde P-X55","→ C-M5","Motor del suelo basculante C-M5 (cabina)",n=="3"?"0 V (PE)":"230 V F-N",27,1));
/* P-X60 (pupitre) y CBTH-X60: señales al CBTH por PCBTH-W1 12x0,5 */
const SEN=[["1","YE · 175"],["2","BK · 174"],["3","BN · 178","Señal del reloj (P-X50:3)"],["4","BK · 177","Señal del reloj (P-X50:4)"],["5","OR · 173"],["6","BK · 172"],["7","RD · 6011","Mando remoto megafonía (→ E-X78:2)"],["8","BK · 171","Mando remoto megafonía (→ E-X78:1)"],["9","BU · 170"],["10","BK · 169"],["11","GR · 168"],["12","BK · 167"],["13","pantalla SH","Pantalla de PCBTH-W1"]];
SEN.forEach(([n,c,fn])=>{const f=fn||"Señales del pupitre al CBTH (contactos P-K80…P-K85): abandono operador, presencia conexión / desconexión, OK Handling, OK Retirada PBB y zapata activada";
 P("P-X60",n,"PCBTH-W1 · "+c,"→ CBTH-X60:"+n,f,"24 V",10,!fn);P("CBTH-X60",n,"PCBTH-W1 · "+c+" desde P-X60:"+n,"—",f,"24 V",10,!fn)});

/* ---- R-CON.M12: conector M12 del semáforo de rotonda R-H1 (folio 96, SB-RGB-251-K-B5: 1/BN +, 2/WH disparo 1, 3/BU −, 4/BK disparo 3, 5/GY disparo 2) ---- */
P("R-CON.M12",1,"ITR-W200 · BN desde IT-X50 (+24 V, hilo 332)","RR-W200 · BN → R-H1 1 (+)","Semáforo en rotonda R-H1: alimentación +24 V","24 V",96,1);
P("R-CON.M12",3,"ITR-W200 · BU desde IT-X50 (0 V, hilo 205)","RR-W200 · BU → R-H1 3 (−)","Semáforo en rotonda R-H1: 0 V","0 V",96,1);
P("R-CON.M12",4,"ITR-W200 · BK desde IT-X50","RR-W200 · BK → R-H1 4 (disparo 3)","Semáforo en rotonda R-H1: disparo 3 (tercer color)","24 V al activarse",96,1);

/* ---- H-X52: foto de campo del 01/12/2026 → bornas 12, 13 y 14 verde-amarillo (PE) ---- */
P("H-X52",13,"PE GNYE","H-W5 / H-W5.1 · GNYE","Tierra (PE) de los enchufes de elevación H-X1 / H-X2 (foto: borna verde-amarillo)","0 V (PE)",23);
P("H-X52",14,"PE GNYE","H-W13 · GNYE","Tierra (PE) del motor de la bomba hidráulica H-M1 (foto: borna verde-amarillo)","0 V (PE)",34);

/* ---- se añaden solo las bornas sin datos ---- */
const nt=t=>String(t||"").replace(/^[+-]/,"").replace(/:.*$/,"").trim().toUpperCase();
const ya=new Set();
Object.values(window.CABLEADO||{}).forEach(e=>(e.n||[]).forEach(n=>{if(n.k=="B"&&n.t)ya.add(nt(n.t)+":"+String(n.p||(n.ps||[]).join("-")))}));
window.BOR_ST.forEach(r=>ya.add(nt(r[0])+":"+r[1]));
let k=0;R.forEach(r=>{const key=nt(r[0])+":"+r[1];if(ya.has(key))return;ya.add(key);window.BOR_ST.push(r);k++});
/* espejo por manguera numerada: si un extremo tiene la borna en las cadenas del PLC y el otro no, el otro extremo es la misma borna
   (conductor = borna). Se completa con el circuito del extremo conocido. */
const PAR=[["E-X68.1","P-X92.1","EP-W4"],["E-X59","P-X51","EP-W1"],["E-X55","H-X51","EH-W1"],["E-X51","IT-X51","EIT-W1"],["E-X57","C-X51","EC-W1"],["E-X54","ET-X51","EET-W1"]];
/* solo bornas por las que pasa ESA manguera (no los puentes locales del bornero) */
const circ={};Object.values(window.CABLEADO||{}).forEach(e=>{const N=(e.n||[]).filter(n=>n.t&&n.k!="?"&&n.k!="C");N.forEach((n,i)=>{if(n.k!="B")return;
 /* la manguera llega en n.v (desde N[i-1]) o sale en N[i+1].v; si el otro extremo ya es un bornero, se sabe dónde va: no se copia */
 const mans=new Set([...(N[i-1]&&N[i-1].k=="B"?[]:(n.v||[])),...(N[i+1]&&N[i+1].k!="B"?(N[i+1].v||[]):[])].filter(v=>v.m).map(v=>v.m));
 const key=nt(n.t)+":"+String(n.p||"");mans.forEach(m=>{(circ[key+"|"+m]=circ[key+"|"+m]||new Set()).add((e.d||"circuito")+(e.m&&e.m!="AUX"?" · "+e.m+" "+e.b:""))})})});
const NC={"EP-W4":27,"EP-W1":24,"EH-W1":24,"EIT-W1":24,"EC-W1":24,"EET-W1":12};
PAR.forEach(([a,b,man])=>{for(let n=1;n<=NC[man];n++){[[a,b],[b,a]].forEach(([x,y])=>{const kx=x+":"+n+"|"+man,ky=y+":"+n;if(ya.has(ky)||!circ[kx])return;
 const f=[...circ[kx]].join(" / ");window.BOR_ST.push(["+"+y,String(n),man+" · "+n+(x==a?" desde ":" hacia ")+x+":"+n,"—",f+" (continuación de "+x+":"+n+" por "+man+")","",""]);ya.add(ky);k++})}});
window.BOR_DOC_N=k;
})();
