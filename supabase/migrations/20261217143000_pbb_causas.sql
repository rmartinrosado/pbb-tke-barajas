-- v1323 · Fase 4: causa real confirmada al cerrar cada OT (aprender de las OT cerradas).
-- Lectura para todos los usuarios con sesión (alimenta el historial del diagnóstico); cada uno añade las suyas; admin corrige/borra.
create table if not exists public.pbb_causas (
  id bigint generated always as identity primary key,
  creado timestamptz not null default now(),
  usuario uuid default auth.uid(),
  ot_id text,
  pos text,
  alarmas text[] not null default '{}',
  donde text,      -- elemento / módulo-borna (p. ej. «ET-S1 · E-A8 6.1»)
  que text,        -- tipo de causa (elemento cambiado, hilo/borna, ajuste…)
  txt text,
  por text
);
create index if not exists pbb_causas_alarmas on public.pbb_causas using gin (alarmas);
create unique index if not exists pbb_causas_ot on public.pbb_causas (ot_id);
alter table public.pbb_causas enable row level security;
drop policy if exists "causas: leer" on public.pbb_causas;
create policy "causas: leer" on public.pbb_causas for select to authenticated using (true);
drop policy if exists "causas: añadir" on public.pbb_causas;
create policy "causas: añadir" on public.pbb_causas for insert to authenticated with check (usuario = auth.uid());
drop policy if exists "causas: corregir propia o admin" on public.pbb_causas;
create policy "causas: corregir propia o admin" on public.pbb_causas for update to authenticated using (usuario = auth.uid() or mi_rol() = 'admin') with check (usuario = auth.uid() or mi_rol() = 'admin');
drop policy if exists "causas: admin borra" on public.pbb_causas;
create policy "causas: admin borra" on public.pbb_causas for delete to authenticated using (mi_rol() = 'admin');
