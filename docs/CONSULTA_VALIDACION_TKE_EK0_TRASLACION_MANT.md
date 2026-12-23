<div class="portada">
<div class="t">Consulta técnica y solicitud de validación</div>
<div class="s">TRASLACIÓN EN MODO MANTENIMIENTO · LÍNEA DE SEGURIDADES E-K0 / E-K0.1</div>
<div class="s" style="font-size:12pt;color:#475569">Pasarelas de embarque (PBB) · Terminales T4 / T4S · Aeropuerto Adolfo Suárez Madrid-Barajas</div>
<div class="b">DIRIGIDO A INGENIERÍA DE TKE · PENDIENTE DE VALIDACIÓN</div>
<div class="v">Documento preparado para su revisión, cumplimentación y firma por TKE.<br>No contiene procedimiento de anulación de seguridades: ese método debe aportarlo y validarlo el fabricante.</div>
</div>

# PARTE A · Identificación

| Campo | Dato |
|---|---|
| Instalación | PBB de las terminales T4 / T4S · Aeropuerto Madrid-Barajas |
| Equipo(s) afectado(s) | PBB nº ______________ (o alcance: ☐ todas las PBB T4/T4S) |
| Sistema | Mando y control RCS · MAX Automate |
| Planos de referencia | Esquema general rev. J (T87911031210) · PBB 504/508 → PBB_504 · PBB 507 → T87911031230 |
| Folios citados | Folio 64 (contactores de seguridad) · Folio 70 (barrera de rotonda) |
| Solicitante (mantenedor) | ______________________________  ·  Cargo: __________________ |
| Empresa / contrato | ______________________________ |
| Fecha de la solicitud | ____ / ____ / ________ |
| Nº de referencia interna | ______________________________ |

---

# PARTE B · Necesidad operativa

En labores de **mantenimiento controlado** se requiere poder **trasladar la pasarela** para probar y verificar las **funciones de mantenimiento de traslación** (desplazamiento del conjunto, bandas de traslación, frenos y finales), en un **entorno asegurado**: sin avión acoplado, sin personas en la zona de movimiento, sin peligros, de forma **provisional** y bajo **supervisión directa** del técnico.

Para dar potencia de traslación (400 V a los variadores) es necesario que los **contactores de seguridad E-K0 y E-K0.1** estén activados. En condiciones normales, con la línea de seguridades abierta durante las pruebas de mantenimiento, esos contactores caen y no es posible la traslación de verificación.

**Lo que se solicita a TKE:** el **procedimiento oficial y de diseño** para realizar esta traslación de mantenimiento de forma segura, **sin** recurrir a la anulación de la vigilancia de seguridad del PLC. El mantenedor **no aplicará** ningún método que inhabilite la detección de seguridad del autómata hasta disponer del procedimiento documentado y validado por el fabricante.

---

# PARTE C · Situación técnica conocida (de los planos)

Datos recabados de los esquemas, aportados únicamente como **contexto** para que TKE identifique el circuito. No constituyen un método de actuación.

| Elemento | Descripción conocida |
|---|---|
| E-K0 / E-K0.1 | Contactores de seguridad que habilitan los 400 V a los variadores de traslación (E-Q1). |
| Mando de bobinas | E-A6 3.1 (DOS03, «CONTACTOR SEGURIDAD 1») → bobina E-K0 A1 · hilo 616 (retorno 617). E-A6 4.1 (DOS04, «CONTACTOR SEGURIDAD 2») → bobina E-K0.1 A1 · hilo 618 (retorno 619). Folio 64. |
| Realimentación al PLC | E-A0 1.1 (IN01, «LÍNEA DE SEGURIDADES»), por contactos **guiados mecánicamente** de E-K0/E-K0.1 en serie, hilos 250/251, común 189. |
| Modo mantenimiento (señal existente) | Salida E-A1 5.2 (OUT19, «PASARELA MANTENIMIENTO») → relé E-K87 · hilo 608. También E-K85 «PASARELA ACTIVADA», E-K86 «PASARELA EN SERVICIO», E-K88 «PASARELA AVERÍA». |
| Barrera de seguridad de rotonda (ref.) | Alarmas 139 / 294. Entrada de seguridad E-A10 3.1 (IN03S), UT del canal 3.2, folio 70. Inhibición en mantenimiento ya resuelta y documentada aparte. |

**Observación técnica:** la realimentación E-A0 1.1 por contactos guiados está precisamente diseñada para **detectar** que los contactores están activados cuando la cadena de seguridad no lo autoriza (fallo de discrepancia). Por ello, forzar las bobinas sin más provoca fallo de PLC. La forma correcta de permitir la traslación de mantenimiento debe ser la **prevista de diseño** por el fabricante.

---

# PARTE D · Puntos a validar por TKE

Se solicita a Ingeniería de TKE que confirme, por escrito, los siguientes puntos:

**D.1 — Método de diseño.** ¿Cuál es el procedimiento **previsto por el fabricante** para trasladar la pasarela en modo mantenimiento manteniendo la habilitación de E-K0/E-K0.1? (p. ej. selector o llave de mantenimiento, lógica de E-K87, velocidad reducida, mando a hombre-muerto…).

Respuesta TKE: _______________________________________________________________

_____________________________________________________________________________

**D.2 — Mecanismo frente al fallo de discrepancia.** ¿Cómo evita el procedimiento oficial el **fallo de discrepancia del PLC** (contactos guiados) **sin** anular la vigilancia de seguridad?

Respuesta TKE: _______________________________________________________________

_____________________________________________________________________________

**D.3 — Punto y método exactos (a indicar por TKE).** Especifíquese el **método autorizado por el fabricante** para habilitar la traslación de mantenimiento, incluyendo —si el procedimiento de TKE así lo contempla— el **punto o puntos exactos** de actuación (módulos, bornas IN/UT, hilos, entradas/salidas y configuración del PLC) y el **folio** del plano. Este apartado lo cumplimenta y firma **TKE**: el mantenedor no propone ni aplica ningún método propio.

| Elemento | A indicar por TKE |
|---|---|
| Método autorizado (tipo) | ______________________________________________ |
| Punto(s) exacto(s): módulo / bornas IN-UT | ______________________________________________ |
| Hilos / entradas-salidas / config. PLC | ______________________________________________ |
| Folio(s) del plano | ______________________________________________ |

Croquis del método, por TKE:

<div style="border:1px solid #94a3b8;border-radius:8px;height:46mm;margin:4px 0 2px"></div>

**D.4 — Seguridades que permanecen activas.** Durante la traslación de mantenimiento, ¿qué seguridades **siguen activas** y cuáles no? (setas de emergencia, bordes sensibles, finales de carrera).

Respuesta TKE: _______________________________________________________________

_____________________________________________________________________________

**D.5 — Condiciones y límites obligatorios.** Velocidad máxima, obligatoriedad de hombre-muerto, señalización, nº de personas, autorizaciones (Responsable de Turno), zona a asegurar.

Respuesta TKE: _______________________________________________________________

_____________________________________________________________________________

**D.6 — Rearme y verificación.** Secuencia para **retirar** el modo/puente y **rearmar TODAS** las seguridades, y comprobaciones de verificación **antes de devolver la PBB a servicio**.

Respuesta TKE: _______________________________________________________________

_____________________________________________________________________________

**D.7 — Riesgos residuales y medidas compensatorias** reconocidas por TKE para este procedimiento.

Respuesta TKE: _______________________________________________________________

_____________________________________________________________________________

**D.8 — Referencia documental TKE.** Nº de procedimiento / instrucción de mantenimiento del fabricante que ampara esta operación: __________________________

---

# PARTE E · Compromiso del mantenedor

El mantenedor se compromete, al aplicar el procedimiento que TKE valide, a:

- Realizarlo **solo en modo mantenimiento**, en **zona asegurada** (sin avión, sin personas, sin peligros), de forma **provisional** y con **supervisión y control directo**.
- **No** emplear ningún método que inhabilite la vigilancia de seguridad del PLC distinto del que TKE documente y autorice.
- **Retirar** el modo/puente y **rearmar todas las seguridades** antes de devolver la PBB a servicio.
- **No** cerrar la OT ni devolver a servicio con el procedimiento activo, y **nunca** operarlo con avión o personas.

Firma del mantenedor: ____________________________  Fecha: ____ / ____ / ________

---

# PARTE F · Validación de TKE

Resultado de la validación:  ☐ APROBADO   ☐ APROBADO CON CONDICIONES   ☐ NO APROBADO

Condiciones / observaciones de TKE: ___________________________________________

_____________________________________________________________________________

_____________________________________________________________________________

| Validado por (TKE) | Cargo | Nº documento TKE | Fecha | Firma |
|---|---|---|---|---|
| ____________________ | ______________ | ______________ | __/__/____ | ____________ |

<div style="margin-top:14px;font-size:9.5pt;color:#475569">Una vez validado y firmado por TKE, el método oficial (D.1–D.3) y sus condiciones (D.4–D.7) se incorporarán al procedimiento de la PWA (regla del agente, texto de alarmas de línea de seguridades y skill), sustituyendo la nota «⏳ pendiente de confirmación».</div>
