# Tensiones 24 VDC / 0 VDC · fuente · señales de mando (rev. 06/12/2026)

Documento vivo generado con `python3 tools/plc-pdf/tensiones.py`.

## Fuente y distribución

- **165 BN / 166 BU** · 230 Vac · E-Q22 (2P 3 A) → E-V3 · Alimentación de la fuente desde la línea SAI (E-S0.1 → E-X66) (folio 29)
- **206 RD** · +24 VDC · E-V3 (+24 V) → E-Q30:1 · Salida + de la FUENTE E-V3 (folio 29)
- **207 WH** · 0 VDC · E-V3 (0 V) → E-Q30:3 · Salida − de la FUENTE E-V3 (folio 29)
- **204 RD** · +24 VDC · E-Q30 (2P 10 A) → E-Q30.0 (PS) cabecera armario · E-X59:1 → EP-W1·1 → P-X51:1 → P-Q30.0 · +24 V general tras E-Q30 (armario y pupitre) (folio 29 · 36 · 38)
- **205 WH** · 0 VDC · E-Q30 → E-Q30.0 · E-X59:2 → P-X51:2 → P-Q30.0 · E-X68:2 · P-X92:2 · regleteros de campo :2 · 0 V COMÚN de todo el sistema 24 VDC (folio 29 · 40)
- **208 RD** · +24 VDC · E-Q30.1 (4 A) → CPU · +24 V CPU del PLC del armario (folio 36)
- **215 RD** · +24 VDC · E-Q30.2 (10 A) → E-X68:4 · +24 V módulos de E/S del armario (folio 36)
- **189 RD** · +24 VDC · E-Q30.3 (10 A) → E-X68:1 → regleteros de campo :1 · +24 V COMÚN de entradas y de todo el campo (folio 37 · 40 · 48)
- **613 RD** · +24 VDC · E-Q30.4 (8 A) → E-X68:6 → E-A5 1.2 / 2.1 · E-X68.1:1 · E-X70:1 · SS-B15 · +24 V módulo de seguridades y sensores de seguridad (folio 37)
- **612 RD** · señal 24 V · E-Q30.0 (PS) Alarm → E-A3 4.4 · Estado protecciones 24 VDC (alarma de los E-Q30.x) (folio 36 · 60)
- **332 RD** · +24 VDC · P-Q30.2 (10 A) → P-X92:1 · +24 V E/S del pupitre (folio 38 · 40)
- **330 RD** · +24 VDC · P-Q30.3 (8 A) → P-X92:3 → display CP-A1 · relé zapata P-U5 · +24 V display y zapata (folio 39)
- **635 / 638 RD** · +24 VDC · P-Q30.1 (2 A) → CPU pupitre · +24 V CPU del PLC del pupitre (revisar en campo) (folio 38)
- **336 RD** · +24 VDC · P-X92.1:1 → finales de carrera de cabina (frenos CABIZ / CABDE) · +24 V común de señales del pupitre / cabina (folio 87)
- **181 / UT** · 24 V pulsado · E-A8 / E-A9 / E-A10 salidas de test UT → cadenas de seguridad · Señal de test del módulo safety (el polímetro marca algo menos de 24 V) (folio 68-70)

Señales de PLC: 229

**Referencia de medida:** 24 V ± 5 % (22,8 – 25,2 V) es un *criterio de mantenimiento TKE Barajas (PWA)*, no una tolerancia del fabricante indicada en los planos. Por debajo de 21,6 V sospechar caída de tensión o mala conexión.
