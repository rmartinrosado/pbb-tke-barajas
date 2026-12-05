-- Agente Supervisor PBB v1. Tablas aisladas; no modifica tablas operativas.
create table if not exists public.agente_hilos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  titulo text not null default 'Nueva consulta',
  contexto jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.agente_mensajes (
  id uuid primary key default gen_random_uuid(),
  hilo_id uuid not null references public.agente_hilos(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  rol text not null check (rol in ('user','assistant')),
  contenido text not null,
  created_at timestamptz not null default now()
);
create index if not exists agente_hilos_user_updated_idx on public.agente_hilos(user_id, updated_at desc);
create index if not exists agente_mensajes_hilo_created_idx on public.agente_mensajes(hilo_id, created_at);
alter table public.agente_hilos enable row level security;
alter table public.agente_mensajes enable row level security;
drop policy if exists agente_hilos_select_own on public.agente_hilos;
create policy agente_hilos_select_own on public.agente_hilos for select to authenticated using (auth.uid() = user_id);
drop policy if exists agente_hilos_insert_own on public.agente_hilos;
create policy agente_hilos_insert_own on public.agente_hilos for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists agente_hilos_update_own on public.agente_hilos;
create policy agente_hilos_update_own on public.agente_hilos for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists agente_hilos_delete_own on public.agente_hilos;
create policy agente_hilos_delete_own on public.agente_hilos for delete to authenticated using (auth.uid() = user_id);
drop policy if exists agente_mensajes_select_own on public.agente_mensajes;
create policy agente_mensajes_select_own on public.agente_mensajes for select to authenticated using (auth.uid() = user_id and exists (select 1 from public.agente_hilos h where h.id = hilo_id and h.user_id = auth.uid()));
drop policy if exists agente_mensajes_insert_user_own on public.agente_mensajes;
create policy agente_mensajes_insert_user_own on public.agente_mensajes for insert to authenticated with check (auth.uid() = user_id and rol = 'user' and exists (select 1 from public.agente_hilos h where h.id = hilo_id and h.user_id = auth.uid()));
grant select, insert, update, delete on public.agente_hilos to authenticated;
grant select, insert on public.agente_mensajes to authenticated;
