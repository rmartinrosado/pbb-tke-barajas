# Guía de uso de la PWA TKE MAINTENANCE · PBB Barajas

Documento vivo, a nivel administrador. Recoge cómo funciona cada pantalla y la lógica que hay detrás.
Se amplía con cada cambio de la PWA hasta el paso a producción. La versión final llevará pantallazos,
los pasos de cada pantalla y un caso práctico completo.

Última actualización: v1222 · 08/12/2026

---

## 1. Recorrido de una avería (visión general)

1. **Registrar OT**: primero se elige la terminal, después la PBB, el nº de OT, la descripción del aviso de CGA y la alarma de la Magelis.
   Al guardar empieza el tiempo.
2. **Llegada**: no se actúa hasta pulsar «He llegado a la posición».
3. **Seguimiento OT**: aquí está la ficha. Mientras se actúa sobre una OT abierta con resolución IA o con aviso del agente,
   solo se ven las fichas abiertas (filtro «OT abiertas»). Las cerradas y las de espera se ven tocando sus contadores.
4. **Primera actuación** (caja roja de la ficha): lo que saca la pasarela ya, con puentes provisionales validados y su croquis.
5. **Guía de campo** de la OT: diagnóstico paso a paso (ver apartado 2).
6. **Resolución IA / Agente**: diagnóstico oficial de la OT (Gemini gratis primero; Claude solo tras avisar del consumo).
   El agente es un copiloto que continúa ese diagnóstico en un chat.
7. **Cierre CGA**: las tres horas (inicio, llegada, cierre), observaciones e informe PDF de la OT.

_Pendiente de completar: pantallazos y pasos detallados de cada pantalla._

---

## 2. Guía de campo de la OT

### 2.1 Para qué sirve
Es la herramienta de diagnóstico de la avería. Solo enseña lo que tiene que ver con la OT, en el orden en que se trabaja en campo.

### 2.2 Orden de las cajas (de arriba abajo)
| Orden | Caja | Para qué |
|---|---|---|
| — | Cabecera de la guía + **Índice de la guía** | Tipo de incidencia, plano a cotejar y el índice numerado de los apartados visibles |
| 1 | ⚠️ Seguridad antes de intervenir | Siempre la primera |
| 2 | Cotejo entre planos | Si la OT tiene planos que cotejar |
| 3 | ⭐ **Actuación más eficaz** | Lo primero que hay que hacer (marcada en naranja en el índice) |
| 4 | Análisis de la OT | Causas y elementos relacionados con lo descrito |
| 5 | Inspección cable a cable | Recorrido borna a borna del circuito afectado |
| 6 | Grupos de casos por sistema | Hidráulica, traslación, seguridades, cabina… plegados |
| 7 | 🧰 Comprobaciones de otros sistemas | Solo los sistemas que no tienen grupo propio en esa OT |
| 8 | Mapa de alimentaciones | Solo si la OT habla de tensión, alimentación o protecciones |
| 9 | Componentes de campo / repuestos | Consulta |
| 10 | Cierre de la actuación | Siempre la última |

Al entrar en la OT, todo lo que hay después de la Actuación más eficaz sale **plegado**. Lo que el técnico abre se queda abierto mientras está en esa OT.

### 2.3 Índice de la guía (v1221)
- Bajo la cabecera sale un índice con **todos los apartados visibles**, numerados en el orden de pantalla.
- Un toque en un número abre ese apartado y salta a él: no hace falta desplazarse buscando.
- Solo cuenta lo que se ve, así que con el filtro de la OT los números siempre coinciden con la pantalla.
- Ya no hay «NIVEL 1 / 2 / 3» sueltos en las cajas.

### 2.4 Qué cajas salen en cada OT (filtro, v1220)
- **Siempre**: Seguridad, Actuación más eficaz, Análisis de la OT, Componentes y Cierre.
- **LEDs del PLC en reposo** e **Inspección cable a cable**: solo si la avería pasa por señales del PLC.
- **Casos de la guía**: se quedan si salen del análisis de la avería o si su título habla de lo que describe la OT
  (p. ej. «cámara» → «Cámaras RCS»; «no sube» → «No sube / no baja»).
- **Con diagnóstico IA**: también se quedan las cajas de un componente que nombra la IA, si ese componente sale en muy pocas cajas.
  Un código que aparece en muchas cajas (p. ej. el switch E-V1) ya no trae cajas ajenas por sí solo.
- **Sin IA**: se filtra igual con la descripción. Si la descripción no se relaciona con nada, se ve la guía entera.
- Un grupo sin ningún caso relacionado se oculta entero.
- Arriba sale el aviso «🎯 Guía filtrada…» con cuántos apartados se han ocultado y el enlace **Ver todo**.

### 2.5 Grupos y sin duplicados (v1218, v1219, v1222)
- Los casos se agrupan por sistema: Hidráulica y elevación · Traslación y giro de ruedas · Seguridades y rearme ·
  Cabina, capota y portón · Equipos A/A, 400 Hz y carro · Iluminación y señalización · Climatización y alimentación auxiliar ·
  Auxiliares y cámaras · PBB 507.
- **Comprobaciones del sistema**: cada sistema va al final de su grupo («🧰 Comprobaciones del sistema · …»), en vez de repetirse
  en un bloque aparte. Los que no tienen grupo en esa OT (PLC y comunicaciones, alimentaciones, pupitre, megafonía, rotonda…)
  quedan en «🧰 Comprobaciones de otros sistemas».
- **Cámaras en una sola caja**: «📹 Cámaras RCS» (IP, dirección web, ubicación, puerto del switch E-V1) lleva dentro el caso
  «Cámaras, display, comunicaciones» y las comprobaciones «Cámaras y red». Siempre va dentro de «Auxiliares y cámaras».
- **Medidas analógicas (E-A4)** es una caja propia, fuera de los grupos.
- «Cotejar PLC (Estado en reposo)» pasa a llamarse **«LEDs del PLC en reposo · foto y cotejo»**, para no confundirla con «Cotejo entre planos».

### 2.6 Lógica interna (para el administrador)
| Pieza | Archivo | Qué hace |
|---|---|---|
| Pinta la guía | `index.html` · `vTec()` | Cabecera, Seguridad, LEDs del PLC, Inspección, casos del tipo, Mapa, Cierre |
| Comprobaciones por sistema | `sistemas.js` | Lista de sistemas con sus comprobaciones y folios |
| Grupos, cámaras y sin duplicados | `guia-grupos.js` | Agrupa casos, mete Cámaras RCS en su grupo y reparte las comprobaciones por sistema |
| Filtro por OT | `ana-ia.js` | Oculta lo que no tiene que ver con la OT (IA o descripción) |
| Orden e índice | `guia-niveles.js` | Coloca Actuación más eficaz → Análisis → Inspección, pliega el resto y pinta el índice |
| Títulos en una línea | `guia-titulos.js` | Misma tipografía en todas las cajas |

---

## 3. Agente supervisor (resumen)
- Responde siempre con **seis apartados fijos**: 1 Actuación inmediata · 2 Mediciones en campo · 3 Hechos de campo ·
  4 Hipótesis · 5 Comprobaciones pendientes · 6 Hechos documentales.
- En pantalla, los apartados de campo salen abiertos y numerados; las hipótesis y los hechos documentales salen plegados.
- Antes de decir que no sabe un dato de la PBB, consulta la guía de campo de esa OT (cámaras RCS, IP, red, switch, PLC, Magelis).

_Pendiente: Panel de control, Registro de OT, Importación de hojas, Mantenimiento preventivo, SOS, Componentes, Gestión y modos de usuario._
