-- v1263: revisiones / dudas en campo (lista docs/revisiones-campo.json + dudas nuevas de campo o del agente) · aplicada el 10/12/2026
create table if not exists public.revision_campo (
  id text primary key,
  origen text not null default 'lista' check (origen in ('lista','campo','agente')),
  titulo text, modulo text, borna text, nota text, comprobar text,
  pasos jsonb not null default '[]'::jsonb,
  resultado text,
  estado text not null default 'pendiente' check (estado in ('pendiente','hecha','confirmada','descartada')),
  por text, hecha_en timestamptz, confirmada_por text, confirmada_en timestamptz,
  creado_en timestamptz not null default now(), actualizado timestamptz not null default now()
);
alter table public.revision_campo enable row level security;
create policy "revcampo leer" on public.revision_campo for select to authenticated using (true);
create policy "revcampo crear" on public.revision_campo for insert to authenticated with check (mi_rol() in ('admin','tecnico'));
create policy "revcampo editar" on public.revision_campo for update to authenticated using (mi_rol() in ('admin','tecnico')) with check (mi_rol() in ('admin','tecnico'));
create policy "revcampo borrar" on public.revision_campo for delete to authenticated using (mi_rol() = 'admin');
