-- Valoración de campo de la resolución IA de cada OT (👍 útil · 👎 no útil · ❓ a la espera de otra resolución).
-- La PWA (admin) la sube a la fuente verificada del agente (pbb_conocimiento, clave «valoracion:<ot>») para que aprenda.
create table if not exists public.ia_valoracion(
  ot_id text primary key,
  orden text, pos text, tipo text,
  voto text not null check (voto in ('util','no_util','otra')),
  comentario text,
  descripcion text,
  resolucion text,
  por text,
  updated_at timestamptz not null default now()
);
alter table public.ia_valoracion enable row level security;
drop policy if exists "ia valoracion leer" on public.ia_valoracion;
create policy "ia valoracion leer" on public.ia_valoracion for select to authenticated using (true);
drop policy if exists "ia valoracion crear" on public.ia_valoracion;
create policy "ia valoracion crear" on public.ia_valoracion for insert to authenticated with check (mi_rol() in ('admin','tecnico'));
drop policy if exists "ia valoracion editar" on public.ia_valoracion;
create policy "ia valoracion editar" on public.ia_valoracion for update to authenticated using (mi_rol() in ('admin','tecnico')) with check (mi_rol() in ('admin','tecnico'));
drop policy if exists "ia valoracion borrar" on public.ia_valoracion;
create policy "ia valoracion borrar" on public.ia_valoracion for delete to authenticated using (mi_rol() = 'admin');
