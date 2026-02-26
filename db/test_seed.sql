-- Seed mínimo para probar UI, Supabase y flujos R2.
-- 1) Reemplaza los UUID de ejemplo en el CTE "params".
-- 2) Ejecuta el script completo en Supabase SQL Editor.
--
-- Consulta IDs rápidos:
--   select id, code, name from public.projects order by code limit 20;
--   select id, email from auth.users order by created_at desc limit 20;

create extension if not exists pgcrypto;

begin;

with params as (
  select
    '00000000-0000-0000-0000-000000000001'::uuid as project_id,
    '00000000-0000-0000-0000-000000000002'::uuid as user_id
)
insert into public.memberships (id, project_id, user_id, role)
select gen_random_uuid(), p.project_id, p.user_id, 'inspector'
from params p
where not exists (
  select 1
  from public.memberships m
  where m.project_id = p.project_id
    and m.user_id = p.user_id
);

with params as (
  select
    '00000000-0000-0000-0000-000000000001'::uuid as project_id,
    '00000000-0000-0000-0000-000000000002'::uuid as user_id
)
insert into public.inbox_entries (
  id, project_id, title, status, type, discipline, file_key, created_by, updated_by, updated_at
)
select *
from (
  select gen_random_uuid(), p.project_id, 'Plano arquitectura nivel 1', 'pending', 'plano', 'arquitectura', null::text, p.user_id, p.user_id, now()
  from params p
  union all
  select gen_random_uuid(), p.project_id, 'Especificación técnica eléctrica', 'pending', 'especificacion', 'electrica', null::text, p.user_id, p.user_id, now()
  from params p
) rows;

with params as (
  select
    '00000000-0000-0000-0000-000000000001'::uuid as project_id,
    '00000000-0000-0000-0000-000000000002'::uuid as user_id
)
insert into public.rdi (
  id, project_id, title, status, due_date, responsible_user_id, attachment_key, created_by, updated_by, updated_at
)
select *
from (
  select gen_random_uuid(), p.project_id, 'Corregir desnivel en losa', 'open', now() + interval '5 day', p.user_id, null::text, p.user_id, p.user_id, now()
  from params p
  union all
  select gen_random_uuid(), p.project_id, 'Actualizar señalización de seguridad', 'pending', now() + interval '2 day', p.user_id, null::text, p.user_id, p.user_id, now()
  from params p
) rows;

with params as (
  select
    '00000000-0000-0000-0000-000000000001'::uuid as project_id,
    '00000000-0000-0000-0000-000000000002'::uuid as user_id
)
insert into public.bitacora_entries (
  id, project_id, notes, photo_key, created_by, updated_by, updated_at
)
select *
from (
  select gen_random_uuid(), p.project_id, 'Recorrido AM: revisión de frentes activos y seguridad.', null::text, p.user_id, p.user_id, now()
  from params p
  union all
  select gen_random_uuid(), p.project_id, 'Recorrido PM: cierre de observaciones de hormigonado.', null::text, p.user_id, p.user_id, now()
  from params p
) rows;

with params as (
  select
    '00000000-0000-0000-0000-000000000001'::uuid as project_id,
    '00000000-0000-0000-0000-000000000002'::uuid as user_id
)
insert into public.meetings (
  id, project_id, summary, status, due_date, created_by, updated_by, updated_at
)
select gen_random_uuid(), p.project_id, 'Comité semanal de avance', 'pending', now() + interval '7 day', p.user_id, p.user_id, now()
from params p;

with params as (
  select
    '00000000-0000-0000-0000-000000000001'::uuid as project_id,
    '00000000-0000-0000-0000-000000000002'::uuid as user_id
)
insert into public.document_versions (
  id, project_id, logical_document_id, version, is_current, file_key, created_by, updated_by, updated_at
)
select *
from (
  select gen_random_uuid(), p.project_id, 'DOC-ITO-001', '1.0', false, 'obras/demo/inbox/2026/02/demo-file-old.pdf', p.user_id, p.user_id, now() - interval '2 day'
  from params p
  union all
  select gen_random_uuid(), p.project_id, 'DOC-ITO-001', '1.1', true, 'obras/demo/inbox/2026/02/demo-file-current.pdf', p.user_id, p.user_id, now()
  from params p
) rows;

with params as (
  select
    '00000000-0000-0000-0000-000000000001'::uuid as project_id,
    '00000000-0000-0000-0000-000000000002'::uuid as user_id
)
insert into public.eepp_submissions (
  id, project_id, status, excel_file_key, created_by, updated_by, updated_at
)
select gen_random_uuid(), p.project_id, 'pending', 'obras/demo/eepp/2026/02/eepp-demo.xlsx', p.user_id, p.user_id, now()
from params p;

with params as (
  select
    '00000000-0000-0000-0000-000000000001'::uuid as project_id,
    '00000000-0000-0000-0000-000000000002'::uuid as user_id
)
insert into public.storage_metadata (
  id, project_id, file_key, module, mime_type, file_size, created_by, updated_by, updated_at
)
select *
from (
  select gen_random_uuid(), p.project_id, 'obras/demo/laboratorio/2026/02/manual-test-1.pdf', 'laboratorio', 'application/pdf', 245760, p.user_id, p.user_id, now()
  from params p
  union all
  select gen_random_uuid(), p.project_id, 'obras/demo/laboratorio/2026/02/manual-test-2.jpg', 'laboratorio', 'image/jpeg', 532480, p.user_id, p.user_id, now()
  from params p
) rows;

with params as (
  select
    '00000000-0000-0000-0000-000000000001'::uuid as project_id,
    '00000000-0000-0000-0000-000000000002'::uuid as user_id
)
insert into public.file_access_logs (
  id, project_id, file_key, action, created_by, updated_by, updated_at
)
select gen_random_uuid(), p.project_id, 'obras/demo/laboratorio/2026/02/manual-test-1.pdf', 'download', p.user_id, p.user_id, now()
from params p;

commit;
