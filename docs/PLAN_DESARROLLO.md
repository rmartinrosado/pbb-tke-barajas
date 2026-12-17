# Plan de desarrollo · PWA TKE MAINTENANCE · PBB Barajas

Fase actual: **beta avanzada / preproducción** (17/12/2026). Funcionalmente completa para el trabajo de campo; la prioridad es
**robustez** antes de añadir más.

| Fase | Contenido | Estado |
|---|---|---|
| **1a · Registro de errores** | Fallos de los móviles a Supabase (`pbb_errores`) con versión, pantalla y OT; vista admin «🐞 Errores» | ✅ v1319 |
| **1b · Pruebas automáticas** | `tests/pruebas.py` (110 pruebas, iPhone simulado) + GitHub Actions en cada subida | ✅ v1320 · v1321 |
| **2 · Puentes activos** | Anotar puente / hilo soltado puesto, franja roja en el Panel, tablero, aviso >4 h, cierre bloqueado | ✅ v1321 |
| **3 · Lógica de diagnóstico única** | Datos → reglas de planos (mandan) → IA (explica). Cada propuesta con fuente y %; aviso si la IA se sale de los planos | ✅ v1322 (1ª parte: hoja Resolución IA y datos a la IA/agente) |
| **4 · Aprender de las OT cerradas** | Al cerrar, «🎯 Causa real» con dos toques → `pbb_causas` → historial en 🧭 y en los datos de la IA/agente | ✅ v1323 |
| **5 · Sin cobertura real** | Cola de OT/SOS en el móvil y envío al volver la red | ✅ v1324 (OT) · ✅ v1325 (planos) |
| **6 · Campo** | ✅ v1326 historial y reincidencias por PBB · ✅ v1327 parte de relevo · ✅ v1328 mediciones guiadas por la ruta · ✅ v1329 QR por PBB · ✅ v1330 voz manos libres | ✅ |
| **7 · Interfaz** | Barra inferior fija (Panel · Seguimiento · SOS · IA · Más) que convive con las laterales, botones grandes, alto contraste | ✅ v1331 |
| 8 · Reorganización interna ⏸ en pausa (17/12/2026, a la espera de probar las fases 1-7 en campo) | Módulos por área, eventos en vez de temporizadores (135 `setInterval`, 153 observadores en v1318) | ⏳ por partes |
| Skills | Ampliar `pbb-tke` con lo aprendido; skill de parte/relevo; skill de desarrollo (reglas del repo) | ⏳ |

Reglas de trabajo: pruebas en verde antes de subir · cada fallo corregido añade su prueba · revisar «Errores» al empezar.

## Pendiente en revisión
- **Rutas de los módulos de seguridad (E-A8…, p. ej. ET-S1 en E-A8 6.1)**: no están trazadas punto a punto en los datos de la app, así que «📏 Medir la ruta del hilo» no las ofrece (sale la de los detectores del mismo movimiento). Falta el folio del esquema rev. J con bornas, hilos y mangueras de cada señal de seguridad para añadirlas. (17/12/2026)
