# Advertencias HMI Magelis · eventos fuera del manual RCS

Documento vivo · actualizado 07/12/2026 00:06

**Estado comprobado en campo:** PBB operativa, en modo remoto y conectada al avión. Estado OK (0 alarmas).

No figuran en el manual MAX Automate RCS (F8-690.0312-51). No son averías: no se abre OT por ellos.

| Cód. | Texto | Significado | Acción | Visto en campo |
|---|---|---|---|---|
| 289 | Llavín remoto | Selector de llave (llavín) en posición REMOTO: la pasarela queda habilitada para el mando desde el puesto remoto. | Ninguna. Es un evento de estado, no una avería. | 06/12/2026 19:20:23, junto con 290 a la misma hora. PBB operativa, en remoto y conectada al avión. Estado OK. |
| 290 | Comunicación Operate Local | Evento de comunicación del modo «Operate Local» (texto literal de la Magelis). Aparece con el paso a remoto (289), a la misma hora. | Ninguna con la PBB operativa. Si coincide con pérdida de mando remoto, revisar las ALARMAS de la tabla superior (no este evento). | 06/12/2026 19:20:23, junto con 289. PBB operativa, en remoto y conectada al avión. Estado OK. |
| 300 | Señal retirada PBB | Registro de la señal de retirada de la pasarela (maniobra de retirada). | Ninguna. Evento de maniobra normal. | 06/12/2026 20:27:37. PBB operativa, en remoto y conectada al avión. Estado OK. |
| 309 | Máquina auto remoto | La pasarela («máquina») trabaja en automático desde el puesto remoto. | Ninguna. Estado de operación normal. | 07/12/2026 00:35:25. PBB operativa, en remoto y conectada al avión. Estado OK. |
