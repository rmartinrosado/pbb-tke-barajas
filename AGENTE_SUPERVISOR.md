# Agente Supervisor PBB — integración v1

## Alcance de esta rama
- Añade una interfaz flotante en la PWA para usuarios con sesión.
- Añade una Edge Function autenticada que limita el uso a perfiles `admin` y `tecnico`.
- Persiste conversaciones aisladas por usuario en `agente_hilos` y `agente_mensajes`.
- El modelo responde como apoyo de diagnóstico; no opera PLC, pasarelas ni funciones de mantenimiento.
- Cada OT se trata como caso independiente. No consulta casos históricos por defecto.
- Esta v1 NO indexa ni recupera automáticamente planos RCS/PLC, OT, averías cerradas ni manuales. El asistente debe declarar esa limitación.

## Instalación manual pendiente (NO ejecutada)
1. Revisar esta PR y validar en Supabase que `perfiles.id` contiene el UUID de `auth.users.id` y que los roles reales son `admin` y `tecnico`.
2. Ejecutar `supabase/migrations/202612050001_agente_supervisor.sql` en el proyecto `cychbpunjexeeazjqyqk`.
3. Configurar el secreto `GEMINI_API_KEY` en Supabase Functions Secrets. Supabase aporta `SUPABASE_URL`, `SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY` al runtime.
4. Desplegar `supabase/functions/agente-supervisor` con verificación JWT activada.
5. Probar con cuenta admin, técnico y operador; confirmar que operador recibe 403, que cada usuario solo ve sus hilos y que los mensajes se guardan.
6. Verificar en staging antes de fusionar o publicar la PWA.

## Seguridad y límites
- No se incorpora ninguna clave de proveedor al frontend.
- La Edge Function valida JWT y rol en servidor, verifica propiedad del hilo y limita el tamaño del mensaje.
- No se han aplicado migraciones ni desplegado funciones en Supabase desde esta rama.
- No se han modificado los datos operativos existentes.
- No se habilita ninguna acción automática ni se puentean seguridades.
