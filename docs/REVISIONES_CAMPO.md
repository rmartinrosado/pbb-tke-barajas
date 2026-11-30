# Revisiones en campo · PWA PBB TKE

Pendientes: 16 · Hechas: 0

## RC-001 · E-A1 · LED 2.1 · borna 3.1 · PENDIENTE
- Origen: Cotejo PLC_RCS ↔ esquema rev. J (2026-11-30)
- Qué pasa: PLC_RCS: «válvula SUBIR elevación»; rev. J: «BAJA 1 ELEVACIÓN» (DON09, hilo 600). Se deja la rev. J.
- Qué comprobar: Etiqueta y destino del hilo de E-A1 3.1: ¿válvula de subida o primera válvula de bajada? Mirar qué LED se enciende al subir y al bajar la PBB.

## RC-002 · E-A1 · LED 2.2 · borna 4.1 · PENDIENTE
- Origen: Cotejo PLC_RCS ↔ esquema rev. J (2026-11-30)
- Qué pasa: PLC_RCS: «válvula BAJAR elevación»; rev. J: «BAJA 2 ELEVACIÓN» (DON10, hilo 601). Se deja la rev. J.
- Qué comprobar: Junto con RC-001: al BAJAR la PBB, ¿se encienden los LED 1 y 2 del módulo 2 de E-A1, o solo el 2?

## RC-003 · E-A1 · LED 4.4 · borna 8.2 · PENDIENTE
- Origen: Cotejo PLC_RCS ↔ esquema rev. J (2026-11-30)
- Qué pasa: PLC_RCS: «AUTORIZACIÓN COLUMNA»; rev. J: reserva sin hilo (DON28). Se deja reserva.
- Qué comprobar: ¿Hay hilo en la borna 8.2 de E-A1 (módulo 4)? Si lo hay, número de hilo y a dónde va.

## RC-004 · E-A9 · LED 1.1 · borna 1.1 · PENDIENTE
- Origen: Cotejo PLC_RCS ↔ esquema rev. J (2026-11-30)
- Qué pasa: PLC_RCS: «AUTORIZACIÓN COLUMNA»; rev. J: «pulsador luminoso OK retirada PBB H-S11» (DIS01, hilo 680). Se deja la rev. J (no se puentea).
- Qué comprobar: Etiqueta del hilo de E-A9 1.1 y si el LED 1 del módulo 1 se enciende al pulsar «OK retirada PBB» en el pupitre.

## RC-005 · E-A10 · LED 4.1 · borna 7.1 · PENDIENTE
- Origen: Cotejo PLC_RCS (2026-11-30)
- Qué pasa: PLC_RCS: modo LOCAL/REMOTO APAGADO en reposo (antes la app lo tenía como «cambia»). Se aplica el PLC_RCS.
- Qué comprobar: LED 1 del módulo 4 de E-A10: apagado en LOCAL y encendido en REMOTO (o al revés).

## RC-006 · COM · PENDIENTE
- Origen: Cotejo PLC_RCS (2026-11-30)
- Qué pasa: Módulo de comunicación con el pupitre P-A0 al final del carril, después de E-A10. En el PLC_RCS está rotulado «E-A5», que ya es la alimentación de seguridades.
- Qué comprobar: Etiqueta real de ese módulo en el armario (¿E-A11?) y LED de estado en servicio.

## RC-007 · P-A5 · LED 1.3 · borna 1.4 · PENDIENTE
- Origen: Tabla de puentes (actuación sin validar) (2026-11-30)
- Qué pasa: Suelo sube derecha → soltar hilo (folio 85). Sale de la regla del estado en reposo, sin validar en campo.
- Qué comprobar: Confirmar con la PBB en servicio el estado del LED y que la actuación saca la pasarela.

## RC-008 · P-A5 · LED 1.4 · borna 2.4 · PENDIENTE
- Origen: Tabla de puentes (actuación sin validar) (2026-11-30)
- Qué pasa: Suelo sube izquierda → soltar hilo (folio 85). Sale de la regla del estado en reposo, sin validar en campo.
- Qué comprobar: Confirmar con la PBB en servicio el estado del LED y que la actuación saca la pasarela.

## RC-009 · P-A5 · LED 2.1 · borna 3.1 · PENDIENTE
- Origen: Tabla de puentes (actuación sin validar) (2026-11-30)
- Qué pasa: Sensores presencia de avión → soltar hilo (folio 85). Sale de la regla del estado en reposo, sin validar en campo.
- Qué comprobar: Confirmar con la PBB en servicio el estado del LED y que la actuación saca la pasarela.

## RC-010 · P-A5 · LED 3.1 · borna 5.1 · PENDIENTE
- Origen: Tabla de puentes (actuación sin validar) (2026-11-30)
- Qué pasa: Brazo autonivelador contacto → soltar hilo (folio 86). Sale de la regla del estado en reposo, sin validar en campo.
- Qué comprobar: Confirmar con la PBB en servicio el estado del LED y que la actuación saca la pasarela.

## RC-011 · P-A5 · LED 3.2 · borna 6.1 · PENDIENTE
- Origen: Tabla de puentes (actuación sin validar) (2026-11-30)
- Qué pasa: Brazo autonivelador arriba 2 → puente 6.1 ↔ 6.2 (+24 V) (folio 86). Sale de la regla del estado en reposo, sin validar en campo.
- Qué comprobar: Confirmar con la PBB en servicio el estado del LED y que la actuación saca la pasarela.

## RC-012 · P-A5 · LED 3.3 · borna 5.4 · PENDIENTE
- Origen: Tabla de puentes (actuación sin validar) (2026-11-30)
- Qué pasa: Brazo autonivelador arriba 1 → puente 5.4 ↔ 5.5 (+24 V) (folio 86). Sale de la regla del estado en reposo, sin validar en campo.
- Qué comprobar: Confirmar con la PBB en servicio el estado del LED y que la actuación saca la pasarela.

## RC-013 · P-A6 · LED 4.1 · borna 7.1 · PENDIENTE
- Origen: Cotejo PLC_RCS ↔ esquema rev. J (pupitre) (2026-11-30)
- Qué pasa: PLC_RCS: «PULSADOR LUMINOSO OK RETIRADA PBB» (apagado); rev. J: láser detector de ala DIG OUT 3 «velocidad lenta» (DIN13). Se deja la rev. J. Va con RC-004 (en el PLC_RCS el OK retirada está aquí y E-A9 1.1 es «autorización columna»).
- Qué comprobar: Qué hay cableado en P-A6 borna 7.1: el pulsador OK retirada PBB (H-S11) o la salida del láser de ala. Pulsar «OK retirada PBB» y ver si se enciende P-A6 mód. 4 LED 1 o E-A9 mód. 1 LED 1.

## RC-014 · P-A6 · LED 4.2 · borna 8.1 · PENDIENTE
- Origen: Cotejo PLC_RCS ↔ esquema rev. J (pupitre) (2026-11-30)
- Qué pasa: PLC_RCS: reserva (apagado); rev. J: láser detector de ala DIG OUT 1 «paro» (DIN14, encendido = sin ala). Se deja la rev. J.
- Qué comprobar: ¿Hay hilo en P-A6 borna 8.1? Si la PBB tiene láser de ala, el LED debe estar encendido sin ala delante.

## RC-015 · P-A6 · LED 2.4 · borna 4.4 · PENDIENTE
- Origen: Cotejo PLC_RCS ↔ planos PBB 504 (2026-11-30)
- Qué pasa: PLC_RCS: reserva (apagado); la PWA: bypass AKS E-S7 solo en 504/508 (planos PBB 504), reserva en el resto.
- Qué comprobar: En 504 o 508: hilo del bypass AKS E-S7 en P-A6 borna 4.4. En otra posición: borna libre.

## RC-016 · ACR · PENDIENTE
- Origen: Foto de campo · caja Himel en el tren de rodaje (manguera ACRAO-W1 al armario AO) (2026-11-30)
- Qué pasa: Caja de bornas de 40 bornas (1-15 + PE 16 · 17-39 + PE 40) en el tren de rodaje, unida al armario AO por la manguera ACRAO-W1. No aparece en el esquema PBB 504/508, ni en el CBTH 504, ni en el AAA (PCA RDX 1520-4UG).
- Qué comprobar: Etiqueta de la regleta (código +ACR-X…), a qué va cada manguera que sale (cuántas y su rótulo) y la relación con las señales AO del CBTH (X3:25-43).
