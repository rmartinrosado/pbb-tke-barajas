# Flujo de comunicación de incidencias en pasarelas

**Procedimiento TKE-AENA de comunicación, gestión y resolución de incidencias en pasarelas de embarque de pasajeros.**

> Documento organizativo (quién avisa a quién, registro y cierre de OT). No cambia el diagnóstico técnico en campo; es el circuito de comunicación y escalado.

## 1. Objeto y alcance
Describe la secuencia de comunicación desde la detección de una incidencia en una pasarela hasta su resolución y el cierre de la orden de trabajo, y el protocolo específico ante una caída de la sala RCS.

## 2. Intervinientes
| Interviniente | Función en el flujo |
|---|---|
| **AAHH** (agente de handling) | Detecta y comunica la incidencia. |
| **Coordinador de vuelo** | Detecta y comunica la incidencia al Coordinador de Pasarelas. |
| **Conductor de pasarelas** | Detecta la incidencia durante la operación y la comunica. |
| **Coordinación de Pasarelas** | Recibe el aviso, lo traslada a CGA-Mtto. y, en paralelo, a Mtto-TKE si falla la comunicación con CGA. Registra el aviso. |
| **CGA (Mtto. / OPS)** | Gestiona la incidencia: abre caso en SGC, abre la OT y avisa al servicio de mantenimiento de TKE. |
| **Mantenimiento de pasarelas (TKE)** | Resuelve la incidencia y comunica la resolución a CGA para el cierre de la OT. |
| **TKE Informática** | Interviene en el protocolo de caída de la sala RCS. |

## 3. Flujo general de comunicación

### Fase 1 · Detección
**Responsable:** AAHH, coordinador de vuelo o conductor de pasarelas.
1. Se detecta la incidencia en la pasarela.
2. El conductor, el AAHH o el coordinador de vuelo comunica la incidencia al Coordinador de Pasarelas.
3. El AAHH avisa a Coordinación de Pasarelas.

### Fase 2 · Gestión
**Responsable:** Coordinación de Pasarelas / CGA.
1. El Coordinador de Pasarelas llama a CGA-Mtto. para comunicar la incidencia.
2. Si falla la comunicación con CGA, el Coordinador de Pasarelas llama **en paralelo** a Mtto-TKE.
3. El Coordinador de Pasarelas registra el aviso a CGA, indicando la **hora** y el **motivo**.
4. CGA avisa a Mantenimiento.

### Fase 3 · Resolución
**Responsable:** CGA / Mantenimiento de pasarelas.
1. CGA avisa al servicio de mantenimiento de pasarelas.
2. CGA abre caso en SGC con la incidencia comunicada por conducción.
3. CGA abre la orden de trabajo (OT).
4. Mantenimiento de pasarelas soluciona el problema.
5. Mantenimiento comunica a CGA la resolución de la incidencia para el cierre de la OT.

### Resumen del flujo
| Fase | Responsable | Acción clave |
|---|---|---|
| 1 · Detección | AAHH / Coord. vuelo / Conductor | Comunicar la incidencia a Coordinación de Pasarelas. |
| 2 · Gestión | Coordinador de Pasarelas | Avisar a CGA-Mtto. (y a Mtto-TKE si falla CGA) y registrar hora y motivo. |
| 3 · Resolución | CGA / Mantenimiento | Abrir caso en SGC y OT, resolver la avería y comunicar la resolución para el cierre. |

## 4. Protocolo específico: caída de la sala RCS

### 4.1 Inicio de la incidencia
El Coordinador de Pasarelas comunica, por teléfono, el inicio de la incidencia a:
- CGA Mtto.
- CGA OPS.
- TKE Informática.

### 4.2 Fin de la incidencia
El Coordinador de Pasarelas comunica, por teléfono, el fin de la incidencia a:
- CGA Mtto.
- CGA OPS.

### 4.3 Criterios de registro
- Todo aviso a CGA debe quedar registrado con la **hora de comunicación** y el **motivo** de la incidencia.
- Toda incidencia gestionada debe tener **caso en SGC** y **orden de trabajo (OT)** asociada.
- La OT **solo se cierra** tras la comunicación expresa de la resolución por parte de Mantenimiento a CGA.
- Ante fallo de comunicación con CGA, la **llamada paralela a Mtto-TKE es obligatoria** para no demorar la intervención y asegurar el correcto nivel de servicio.

---
*Fuente: procedimiento TKE-AENA «Flujo de comunicación de incidencias en pasarelas». Incorporado a la PWA el 18/12/2026. Documentación operativa, no interviene en el diagnóstico técnico del agente.*
