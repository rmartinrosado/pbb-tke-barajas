-- RAG documental PBB TKE: índice híbrido por texto exacto y similitud semántica.
-- Los PDF originales permanecen en el bucket privado "planos".
create extension if not exists vector with schema extensions;

create table if not exists public.pbb_documentos (
  id uuid primary key default gen_random_uuid(),
  bucket_id text not null default 'planos' check (bucket_id = 'planos'),
  storage_path text not null unique,
  nombre_archivo text not null,
  tipo text,
  revision text,
  posicion text,
  estado_indexacion text not null default 'pendiente'
    check (estado_indexacion in ('pendiente','indexando','indexado','parcial','error')),
  total_paginas integer not null default 0,
  paginas_indexadas integer not null default 0,
  modelo_embedding text not null default 'gemini-embedding-001',
  dimensiones_embedding integer not null default 768,
  error_indexacion text,
  creado_por uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pbb_documentos_fragmentos (
  id bigint generated always as identity primary key,
  documento_id uuid not null references public.pbb_documentos(id) on delete cascade,
  pagina_pdf integer not null check (pagina_pdf > 0),
  folio text,
  numero_fragmento integer not null default 1,
  contenido text not null,
  identificadores text[] not null default '{}',
  embedding extensions.vector(768),
  busqueda tsvector generated always as (to_tsvector('simple', coalesce(contenido,''))) stored,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique(documento_id, pagina_pdf, numero_fragmento)
);

create index if not exists pbb_frag_embedding_hnsw
  on public.pbb_documentos_fragmentos using hnsw (embedding vector_cosine_ops);
create index if not exists pbb_frag_busqueda_gin
  on public.pbb_documentos_fragmentos using gin (busqueda);
create index if not exists pbb_frag_identificadores_gin
  on public.pbb_documentos_fragmentos using gin (identificadores);
create index if not exists pbb_frag_documento_pagina
  on public.pbb_documentos_fragmentos (documento_id, pagina_pdf);

alter table public.pbb_documentos enable row level security;
alter table public.pbb_documentos_fragmentos enable row level security;
revoke all on public.pbb_documentos from anon, authenticated;
revoke all on public.pbb_documentos_fragmentos from anon, authenticated;
grant all on public.pbb_documentos to service_role;
grant all on public.pbb_documentos_fragmentos to service_role;
grant usage, select on sequence public.pbb_documentos_fragmentos_id_seq to service_role;

create or replace function public.buscar_fragmentos_pbb(
  query_embedding extensions.vector(768),
  query_text text,
  match_count integer default 8
)
returns table (
  fragmento_id bigint,
  documento_id uuid,
  nombre_archivo text,
  tipo text,
  revision text,
  posicion text,
  pagina_pdf integer,
  folio text,
  contenido text,
  identificadores text[],
  similitud_semantica double precision,
  puntuacion double precision
)
language sql
stable
security invoker
set search_path = public, extensions
as $$
  with codigos as (
    select coalesce(array_agg(distinct upper(m[1])), '{}'::text[]) as lista
    from regexp_matches(coalesce(query_text,''), '\\+?([A-Z]{1,4}[0-9]?-[A-Z]{1,3}[0-9]+(\\.[0-9]+)?)', 'gi') as m
  ),
  vector_hits as (
    select f.id, (1 - (f.embedding <=> query_embedding))::double precision as sem
    from public.pbb_documentos_fragmentos f
    where f.embedding is not null
    order by f.embedding <=> query_embedding
    limit least(greatest(match_count,1) * 5, 100)
  ),
  text_hits as (
    select f.id,
      ts_rank_cd(f.busqueda, websearch_to_tsquery('simple', coalesce(query_text,'')))::double precision as lex,
      (cardinality(c.lista) > 0 and f.identificadores && c.lista) as exact_code
    from public.pbb_documentos_fragmentos f
    cross join codigos c
    where (length(trim(coalesce(query_text,''))) > 0
       and f.busqueda @@ websearch_to_tsquery('simple', query_text))
       or (cardinality(c.lista) > 0 and f.identificadores && c.lista)
    order by exact_code desc, lex desc
    limit least(greatest(match_count,1) * 5, 100)
  ),
  combined as (
    select coalesce(v.id,t.id) as id,
      max(v.sem) as sem,
      max(t.lex) as lex,
      coalesce(bool_or(t.exact_code),false) as exact_code
    from vector_hits v
    full outer join text_hits t on t.id=v.id
    group by coalesce(v.id,t.id)
  )
  select f.id, d.id, d.nombre_archivo, d.tipo, d.revision, d.posicion,
    f.pagina_pdf, f.folio, f.contenido, f.identificadores,
    coalesce(c.sem,0),
    (coalesce(c.sem,0) * 0.60
      + least(coalesce(c.lex,0),1) * 0.20
      + case when c.exact_code then 0.35 else 0 end)::double precision as puntuacion
  from combined c
  join public.pbb_documentos_fragmentos f on f.id=c.id
  join public.pbb_documentos d on d.id=f.documento_id
  where d.estado_indexacion in ('indexado','parcial')
  order by puntuacion desc, f.pagina_pdf asc
  limit least(greatest(match_count,1),30);
$$;

revoke all on function public.buscar_fragmentos_pbb(extensions.vector, text, integer) from public, anon, authenticated;
grant execute on function public.buscar_fragmentos_pbb(extensions.vector, text, integer) to service_role;
