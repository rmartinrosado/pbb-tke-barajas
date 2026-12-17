# Pruebas automáticas (Fase 1b · v1320)

`python3 tests/pruebas.py` abre la PWA en un iPhone simulado, sin internet y con Supabase de mentira
(`stub-supabase.js`), y recorre: arranque, Panel, Seguimiento, Actuación SOS (pulsación larga, posición, alarma sin teclado,
síntoma opcional, crear OT), Resolución IA, botón IA arrastrable, preventivo (festivo) y registro de errores.

- Regla: **antes de subir un cambio se pasan las pruebas**; cada arreglo de un fallo añade su prueba aquí.
- En GitHub se pasan solas en cada subida (`.github/workflows/pruebas.yml`).
