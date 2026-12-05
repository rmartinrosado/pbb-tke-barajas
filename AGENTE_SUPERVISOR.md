# Agente Supervisor PBB — integración v1

## Alcance
- Interfaz de conversación integrada en la PWA TKE MAINTENANCE.
- Edge Function `agente-supervisor` con JWT obligatorio y validación de roles `admin` y `tecnico`.
- Conversaciones persistidas por usuario en `agente_hilos` y `agente_mensajes`, con RLS.
- Apoyo al diagnóstico; no opera PLC, pasarelas ni funciones de mantenimiento.
- Cada OT/incidencia nueva es un caso independiente. No consulta averías históricas por defecto.
- Esta v1 NO recupera automáticamente planos RCS/PLC, OT, averías cerradas ni manuales. No debe afirmar que ha consultado documentación que no se le haya proporcionado.

## Estado de instalación (5 diciembre 2026)
- Migración `agente_supervisor_v1`: aplicada en el proyecto Supabase `cychbpunjexeeazjqyqk`.
- Tablas `agente_hilos` y `agente_mensajes`: creadas y con RLS habilitado.
- Edge Function `agente-supervisor`: desplegada con verificación JWT activada.
- Se debe confirmar con una consulta real que el secreto `GEMINI_API_KEY` está configurado y que Gemini responde correctamente.
- La interfaz solo estará publicada en la PWA cuando esta rama se fusione y se despliegue la actualización web.

## Validación pendiente antes de producción
1. Confirmar que `GEMINI_API_KEY` existe en Edge Function Secrets; nunca introducirlo en el frontend ni compartirlo por chat.
2. Probar inicio de sesión con admin y técnico.
3. Probar que operador recibe 403.
4. Confirmar que cada usuario solo accede a sus propios expedientes.
5. Probar una conversación completa y comprobar que ambos mensajes quedan guardados.
6. Verificar la interfaz en la PWA y revisar logs de la Edge Function.

## Seguridad y límites
- No se incorpora ninguna clave de proveedor al frontend.
- La función valida JWT, rol y propiedad del expediente.
- No se habilita ninguna acción automática sobre equipos.
- No se ordena puentear ni anular seguridades.
- La integración con planos, OT y documentación técnica queda para una fase posterior, con trazabilidad de fuente y revisión técnica.
