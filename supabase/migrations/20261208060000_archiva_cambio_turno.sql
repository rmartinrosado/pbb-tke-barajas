-- v1227: en cada cambio de turno (07:01, 15:01 y 23:01 hora de Madrid) las OT CERRADAS salen de Seguimiento.
-- Al borrarse de «incidencias», el disparador trg_archiva_incidencia_del las deja guardadas en ot_historico
-- (Gestión › Histórico OT). Las OT abiertas y las de espera de condiciones no se tocan.
create or replace function public.archiva_cambio_turno(forzar boolean default false)
returns integer language plpgsql security definer set search_path = public as $$
declare h int := extract(hour from (now() at time zone 'Europe/Madrid'))::int; n int := 0;
begin
  if not forzar and h not in (7, 15, 23) then return 0; end if;
  with d as (delete from incidencias where coalesce(datos->>'estado','') = 'cerrada' returning 1)
  select count(*) into n from d;
  return n;
end $$;
revoke all on function public.archiva_cambio_turno(boolean) from public, anon, authenticated;
select cron.schedule('archiva-cambio-turno', '1 * * * *', $$select public.archiva_cambio_turno()$$);
