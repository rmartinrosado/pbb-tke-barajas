-- v1319 · Fase 1a: registro de errores de la PWA (lo que falla en el iPhone de cada técnico llega aquí).
-- Cada usuario con sesión solo puede AÑADIR filas suyas; solo el admin las lee y las marca como revisadas.
create table if not exists public.pbb_errores (
  id bigint generated always as identity primary key,
  creado timestamptz not null default now(),
  usuario uuid default auth.uid(),
  version text,
  vista text,
  ot text,
  tipo text,          -- error | promesa | aviso | funcion
  mensaje text,
  fuente text,        -- archivo:línea:columna
  pila text,
  agente text,        -- navegador / iOS
  veces int not null default 1,
  revisado boolean not null default false
);
create index if not exists pbb_errores_creado on public.pbb_errores (creado desc);
alter table public.pbb_errores enable row level security;
drop policy if exists "errores: cada uno añade los suyos" on public.pbb_errores;
create policy "errores: cada uno añade los suyos" on public.pbb_errores
  for insert to authenticated with check (usuario = auth.uid());
drop policy if exists "errores: admin lee" on public.pbb_errores;
create policy "errores: admin lee" on public.pbb_errores
  for select to authenticated using (mi_rol() = 'admin');
drop policy if exists "errores: admin marca revisado" on public.pbb_errores;
create policy "errores: admin marca revisado" on public.pbb_errores
  for update to authenticated using (mi_rol() = 'admin') with check (mi_rol() = 'admin');
drop policy if exists "errores: admin borra" on public.pbb_errores;
create policy "errores: admin borra" on public.pbb_errores
  for delete to authenticated using (mi_rol() = 'admin');
