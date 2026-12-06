-- Índice espacial complementario de páginas PDF para el Agente Supervisor.
-- No altera kb_paginas ni sustituye el texto original ya indexado.
create table if not exists public.kb_paginas_layout (
  doc text not null,
  pag integer not null,
  layout jsonb not null,
  ts timestamptz not null default now(),
  constraint kb_paginas_layout_doc_pag_key unique (doc, pag)
);

alter table public.kb_paginas_layout enable row level security;

-- Sin políticas para anon/authenticated: acceso solo mediante Edge Functions
-- que usan service_role después de validar JWT y rol admin/técnico.
revoke all on table public.kb_paginas_layout from anon, authenticated;
grant all on table public.kb_paginas_layout to service_role;
