-- Examen técnico · averías COMPROBADAS EN CAMPO (botón ✔ junto al número de la avería, solo administrador).
-- Una avería validada pasa a la fuente verificada del agente (pbb_conocimiento, tipo «regla», clave «validado:<id>»)
-- como resolución contrastada en campo para futuras averías.
create table if not exists public.examen_validado(
  id text primary key,
  por text,
  nota text,
  validado_en timestamptz not null default now()
);
alter table public.examen_validado enable row level security;
drop policy if exists "examen validado leer" on public.examen_validado;
create policy "examen validado leer" on public.examen_validado for select to authenticated using (true);
drop policy if exists "examen validado crear" on public.examen_validado;
create policy "examen validado crear" on public.examen_validado for insert to authenticated with check (mi_rol() = 'admin');
drop policy if exists "examen validado editar" on public.examen_validado;
create policy "examen validado editar" on public.examen_validado for update to authenticated using (mi_rol() = 'admin') with check (mi_rol() = 'admin');
drop policy if exists "examen validado borrar" on public.examen_validado;
create policy "examen validado borrar" on public.examen_validado for delete to authenticated using (mi_rol() = 'admin');
