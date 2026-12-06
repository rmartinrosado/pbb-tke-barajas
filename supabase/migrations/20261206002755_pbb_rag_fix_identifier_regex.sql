-- Corrige la extracción de identificadores técnicos para búsquedas exactas.
create or replace function public.buscar_fragmentos_pbb(
  query_embedding extensions.vector(768),
  query_text text,
  match_count integer default 8
)
returns table (
  fragmento_id bigint, documento_id uuid, nombre_archivo text, tipo text,
  revision text, posicion text, pagina_pdf integer, folio text, contenido text,
  identificadores text[], similitud_semantica double precision, puntuacion double precision
)
language sql stable security invoker
set search_path = public, extensions
as $$
  with codigos as (
    select coalesce(array_agg(distinct upper(m[1])), '{}'::text[]) as lista
    from regexp_matches(coalesce(query_text,''), '\+?([A-Z]{1,4}[0-9]?-[A-Z]{1,3}[0-9]+(\.[0-9]+)?)', 'gi') as m
  ),
  vector_hits as (
    select f.id, (1 - (f.embedding <=> query_embedding))::double precision as sem
    from public.pbb_documentos_fragmentos f where f.embedding is not null
    order by f.embedding <=> query_embedding limit least(greatest(match_count,1) * 5, 100)
  ),
  text_hits as (
    select f.id,
      ts_rank_cd(f.busqueda, websearch_to_tsquery('simple', coalesce(query_text,'')))::double precision as lex,
      (cardinality(c.lista) > 0 and f.identificadores && c.lista) as exact_code
    from public.pbb_documentos_fragmentos f cross join codigos c
    where (length(trim(coalesce(query_text,''))) > 0 and f.busqueda @@ websearch_to_tsquery('simple', query_text))
       or (cardinality(c.lista) > 0 and f.identificadores && c.lista)
    order by exact_code desc, lex desc limit least(greatest(match_count,1) * 5, 100)
  ),
  combined as (
    select coalesce(v.id,t.id) as id, max(v.sem) as sem, max(t.lex) as lex,
      coalesce(bool_or(t.exact_code),false) as exact_code
    from vector_hits v full outer join text_hits t on t.id=v.id
    group by coalesce(v.id,t.id)
  )
  select f.id, d.id, d.nombre_archivo, d.tipo, d.revision, d.posicion,
    f.pagina_pdf, f.folio, f.contenido, f.identificadores, coalesce(c.sem,0),
    (coalesce(c.sem,0)*0.60 + least(coalesce(c.lex,0),1)*0.20 + case when c.exact_code then 0.35 else 0 end)::double precision
  from combined c join public.pbb_documentos_fragmentos f on f.id=c.id
  join public.pbb_documentos d on d.id=f.documento_id
  where d.estado_indexacion in ('indexado','parcial')
  order by puntuacion desc, f.pagina_pdf asc
  limit least(greatest(match_count,1),30);
$$;
revoke all on function public.buscar_fragmentos_pbb(extensions.vector, text, integer) from public, anon, authenticated;
grant execute on function public.buscar_fragmentos_pbb(extensions.vector, text, integer) to service_role;
