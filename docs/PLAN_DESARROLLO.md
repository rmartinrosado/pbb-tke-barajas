# Plan de desarrollo · PWA TKE MAINTENANCE · PBB Barajas

Fase actual: **beta avanzada / preproducción** (17/12/2026). Funcionalmente completa para el trabajo de campo; la prioridad es
**robustez** antes de añadir más.

| Fase | Contenido | Estado |
|---|---|---|
| **1a · Registro de errores** | Fallos de los móviles a Supabase (`pbb_errores`) con versión, pantalla y OT; vista admin «🐞 Errores» | ✅ v1319 |
| **1b · Pruebas automáticas** | `tests/pruebas.py` (53 pruebas, iPhone simulado) + GitHub Actions en cada subida | ✅ v1320 · v1321 |
| **2 · Puentes activos** | Anotar puente / hilo soltado puesto, franja roja en el Panel, tablero, aviso >4 h, cierre bloqueado | ✅ v1321 |
| **3 · Lógica de diagnóstico única** | Datos → reglas de planos (mandan) → IA (explica). Cada propuesta con fuente y %; aviso si la IA se sale de los planos | ✅ v1322 (1ª parte: hoja Resolución IA y datos a la IA/agente) |
| **4 · Aprender de las OT cerradas** | Al cerrar, «🎯 Causa real» con dos toques → `pbb_causas` → historial en 🧭 y en los datos de la IA/agente | ✅ v1323 (tabla pendiente de crear en Supabase) |
| 5 · Sin cobertura real ⏳ siguiente | Cola de OT/SOS en el móvil, planos y guía de cada PBB descargados | ⏳ |
| 6 · Campo | QR por PBB/armario · historial y reincidencias · mediciones guiadas (24 V) · parte de relevo · voz | ⏳ |
| 7 · Interfaz | Barra inferior fija (Panel · Seguimiento · SOS · IA · Más), botones para guantes, alto contraste | ⏳ |
| 8 · Reorganización interna | Módulos por área, eventos en vez de temporizadores (135 `setInterval`, 153 observadores en v1318) | ⏳ por partes |
| Skills | Ampliar `pbb-tke` con lo aprendido; skill de parte/relevo; skill de desarrollo (reglas del repo) | ⏳ |

Reglas de trabajo: pruebas en verde antes de subir · cada fallo corregido añade su prueba · revisar «Errores» al empezar.
