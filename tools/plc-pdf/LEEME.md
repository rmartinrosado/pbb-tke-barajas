# Croquis PDF del PLC del armario eléctrico (E-A0 … E-A10)

Regla: **cada vez que cambie un croquis de puentes** (cableado.js / cableado-revj.js, puentes-lista.js, puentes-planos.js o el `PLC` de index.html):

1. `python3 tools/plc-pdf/pdf.py E` (armario) y `python3 tools/plc-pdf/pdf.py P` (pupitre, `docs/PLC_pupitre_conjunto.pdf`) y `python3 tools/plc-pdf/revisiones.py` → regeneran `docs/PLC_armario_electrico_conjunto.pdf` con los datos actuales de la PWA.
2. En `plano-plc.js` poner `rev` de cada documento (fecha UTC de ahora) y `V` (versión nueva) y subir la versión de la app.
3. Al abrir la PWA un técnico/admin, la copia nueva se sube a Planos; en la lista solo se ve la más nueva y un admin borra las viejas.

Revisiones en campo: `docs/revisiones-campo.json` (y `docs/REVISIONES_CAMPO.md`). Las pendientes con módulo y LED salen en el PDF como «🔎 REVISAR EN CAMPO». Al resolver una, poner `estado: "hecha"` y `resultado`, corregir los datos y regenerar el PDF.


Tensiones 24 VDC / 0 VDC (documento vivo): `python3 tools/plc-pdf/tensiones.py` → `docs/Tensiones_24V_0V_senales_de_mando.pdf` (fuente E-V3 y distribución, regleteros 24/0 V por ubicación, señales de mando por ubicación de campo y referencias del polímetro). Cuando cambie el cableado o se detecte una variación en campo: corregir el dato en la PWA, regenerar, poner `rev` en plano-plc.js y subir `V` y la versión de la app.
