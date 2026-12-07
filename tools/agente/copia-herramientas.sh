#!/bin/sh
# Copia las herramientas compartidas a cada función antes de desplegar
cd "$(dirname "$0")/../.."
for f in agente-supervisor consulta-sos; do cp supabase/functions/_shared/pbb-herramientas.ts supabase/functions/$f/herramientas.ts; done
