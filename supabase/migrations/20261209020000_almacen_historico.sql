-- v1243 (09/12/2026): almacén PRIVADO «historico» para los archivos del histórico de OT.
-- Carpeta fotos-actuaciones/: fotos de la Magelis (y demás fotos de la Actuación) guardadas con cada OT.
-- Solo usuarios con sesión pueden subir y ver (la app las enseña con enlaces firmados temporales).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('historico', 'historico', false, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists historico_subir_auth on storage.objects;
create policy historico_subir_auth on storage.objects for insert to authenticated
  with check (bucket_id = 'historico');

drop policy if exists historico_leer_auth on storage.objects;
create policy historico_leer_auth on storage.objects for select to authenticated
  using (bucket_id = 'historico');
