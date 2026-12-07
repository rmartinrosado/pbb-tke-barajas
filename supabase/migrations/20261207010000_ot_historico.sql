-- Histórico de OT cerradas (v1183). Copia de cada OT al cerrarse: no se pierde aunque se borre de la lista de Seguimiento.
create table if not exists public.ot_historico (
  id text primary key,
  orden text,
  pos text,
  fecha date,
  tipo text,
  datos jsonb not null,
  archivado_at timestamptz not null default now(),
  editado_admin boolean not null default false,
  editado_por uuid,
  editado_at timestamptz
);
create index if not exists ot_historico_orden on public.ot_historico (orden);
create index if not exists ot_historico_fecha on public.ot_historico (fecha desc);
alter table public.ot_historico enable row level security;
drop policy if exists "hist ver" on public.ot_historico;
create policy "hist ver" on public.ot_historico for select to authenticated using (true);
drop policy if exists "hist borrar" on public.ot_historico;
create policy "hist borrar" on public.ot_historico for delete to authenticated using (mi_rol() = 'admin');

-- Archivar (técnico o admin): inserta o actualiza; no pisa las OT corregidas por un admin.
create or replace function public.archivar_ot(lista jsonb) returns integer
language plpgsql security definer set search_path = public as $$
declare r jsonb; n integer := 0;
begin
  if coalesce(mi_rol(), '') not in ('tecnico', 'admin') then raise exception 'sin permiso'; end if;
  for r in select * from jsonb_array_elements(coalesce(lista, '[]'::jsonb)) loop
    if coalesce(r->>'id', '') = '' or coalesce(r->>'estado', '') <> 'cerrada' then continue; end if;
    insert into ot_historico (id, orden, pos, fecha, tipo, datos)
    values (r->>'id', r->>'orden', r->>'pos',
            case when r->>'fecha' ~ '^\d{4}-\d{2}-\d{2}' then (left(r->>'fecha', 10))::date end, r->>'tipo', r)
    on conflict (id) do update set orden = excluded.orden, pos = excluded.pos, fecha = excluded.fecha,
      tipo = excluded.tipo, datos = excluded.datos, archivado_at = now()
      where not ot_historico.editado_admin;
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public.archivar_ot(jsonb) from public, anon;
grant execute on function public.archivar_ot(jsonb) to authenticated;

-- Editar (solo admin).
create or replace function public.editar_ot_historico(p_id text, p_datos jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(mi_rol(), '') <> 'admin' then raise exception 'solo administrador'; end if;
  update ot_historico set datos = p_datos, orden = p_datos->>'orden', pos = p_datos->>'pos', tipo = p_datos->>'tipo',
    fecha = case when p_datos->>'fecha' ~ '^\d{4}-\d{2}-\d{2}' then (left(p_datos->>'fecha', 10))::date else fecha end,
    editado_admin = true, editado_por = auth.uid(), editado_at = now()
  where id = p_id;
  if not found then raise exception 'OT no encontrada en el histórico'; end if;
end $$;
revoke all on function public.editar_ot_historico(text, jsonb) from public, anon;
grant execute on function public.editar_ot_historico(text, jsonb) to authenticated;

-- Carga inicial con las OT cerradas que hay ahora.
insert into ot_historico (id, orden, pos, fecha, tipo, datos)
select i.id::text, i.datos->>'orden', i.datos->>'pos',
       case when i.datos->>'fecha' ~ '^\d{4}-\d{2}-\d{2}' then (left(i.datos->>'fecha', 10))::date end,
       i.datos->>'tipo', i.datos || jsonb_build_object('id', i.id::text)
from incidencias i where i.datos->>'estado' = 'cerrada'
on conflict (id) do nothing;

-- Archivo automático en el servidor: toda OT cerrada se copia al histórico al guardarse y justo antes de borrarse.
create or replace function public.archiva_incidencia() returns trigger
language plpgsql security definer set search_path = public as $$
declare r record; d jsonb;
begin
  if tg_op = 'DELETE' then r := old; else r := new; end if;
  if coalesce(r.datos->>'estado', '') = 'cerrada' then
    d := r.datos || jsonb_build_object('id', r.id::text);
    insert into ot_historico (id, orden, pos, fecha, tipo, datos)
    values (r.id::text, d->>'orden', d->>'pos',
            case when d->>'fecha' ~ '^\d{4}-\d{2}-\d{2}' then (left(d->>'fecha', 10))::date end, d->>'tipo', d)
    on conflict (id) do update set orden = excluded.orden, pos = excluded.pos, fecha = excluded.fecha,
      tipo = excluded.tipo, datos = excluded.datos, archivado_at = now()
      where not ot_historico.editado_admin;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;
revoke all on function public.archiva_incidencia() from public, anon, authenticated;
drop trigger if exists trg_archiva_incidencia on public.incidencias;
create trigger trg_archiva_incidencia after insert or update on public.incidencias
  for each row execute function public.archiva_incidencia();
drop trigger if exists trg_archiva_incidencia_del on public.incidencias;
create trigger trg_archiva_incidencia_del before delete on public.incidencias
  for each row execute function public.archiva_incidencia();
-- 07/12/2026: 19 OT cerradas recuperadas a mano (borradas de «incidencias» a las 01:14-01:17 antes de existir el histórico).
