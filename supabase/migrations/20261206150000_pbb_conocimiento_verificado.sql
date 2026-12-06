-- Agente Supervisor PBB · fuente verificada de la PWA (cableado borna a borna, borneros, componentes, alarmas, reglas y revisiones de campo).
-- Solo service_role (Edge Function agente-supervisor) lee y escribe: RLS activo sin políticas.
create table if not exists public.pbb_conocimiento(
  clave text primary key,
  tipo text not null,
  titulo text not null,
  contenido text not null,
  identificadores text[] not null default '{}',
  prioridad int not null default 0,
  fuente text not null default 'PWA',
  sync_id text,
  updated_at timestamptz not null default now(),
  tsv tsvector generated always as (to_tsvector('spanish'::regconfig, coalesce(titulo,'')||' '||coalesce(contenido,''))) stored
);
create index if not exists pbb_conocimiento_ids on public.pbb_conocimiento using gin(identificadores);
create index if not exists pbb_conocimiento_tsv on public.pbb_conocimiento using gin(tsv);
create index if not exists pbb_conocimiento_tipo on public.pbb_conocimiento(tipo);
alter table public.pbb_conocimiento enable row level security;

create or replace function public.buscar_conocimiento_pbb(q text, ids text[], n int default 14)
returns table(clave text, tipo text, titulo text, contenido text, identificadores text[], puntuacion real)
language sql stable set search_path=public as $$
  with qq as (select case when coalesce(q,'')='' then null else websearch_to_tsquery('spanish', q) end as t)
  select k.clave,k.tipo,k.titulo,k.contenido,k.identificadores,
    ( coalesce((select count(*) from unnest(k.identificadores) i where i = any(coalesce(ids,'{}'))),0)*3
    + case when qq.t is not null then ts_rank(k.tsv, qq.t)*20 else 0 end
    + case when k.tipo='regla' then 1.5 else 0 end )::real as puntuacion
  from pbb_conocimiento k, qq
  where (ids is not null and k.identificadores && ids) or (qq.t is not null and k.tsv @@ qq.t)
  order by puntuacion desc, k.prioridad desc
  limit greatest(1, least(n, 40));
$$;
revoke all on function public.buscar_conocimiento_pbb(text,text[],int) from public, anon, authenticated;
grant execute on function public.buscar_conocimiento_pbb(text,text[],int) to service_role;
