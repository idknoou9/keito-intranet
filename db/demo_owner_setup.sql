-- Configuración de usuario demo como Dueño (admin)
-- Ejecutar en Supabase SQL Editor.
--
-- Caso A: crear proyecto y dejar al demo como dueño.
-- Cambia demo_email, project_code y project_name.

create extension if not exists pgcrypto;

with input as (
  select
    'demo@keito.cl'::text as demo_email,
    'DEMO-ITO-001'::text as project_code,
    'Proyecto Demo ITO'::text as project_name
),
demo_user as (
  select id
  from auth.users
  where email = (select demo_email from input)
  limit 1
),
created_project as (
  insert into public.projects (id, code, name, active, created_by, updated_by, updated_at)
  select gen_random_uuid(), i.project_code, i.project_name, true, du.id, du.id, now()
  from input i
  cross join demo_user du
  where not exists (
    select 1 from public.projects p where p.code = i.project_code
  )
  returning id
),
target_project as (
  select id from created_project
  union all
  select p.id
  from public.projects p
  where p.code = (select project_code from input)
  limit 1
),
updated_membership as (
  update public.memberships m
  set role = 'admin'
  where m.project_id = (select id from target_project)
    and m.user_id = (select id from demo_user)
  returning m.id
)
insert into public.memberships (id, project_id, user_id, role)
select gen_random_uuid(), tp.id, du.id, 'admin'
from target_project tp
cross join demo_user du
where not exists (
  select 1
  from public.memberships m
  where m.project_id = tp.id
    and m.user_id = du.id
);

-- Caso B: proyecto ya existe y quieres subir permisos del demo a Dueño (admin).
-- Cambia demo_email y project_code y ejecuta este bloque:
--
-- with input as (
--   select
--     'demo@keito.cl'::text as demo_email,
--     'DEMO-ITO-001'::text as project_code
-- ),
-- demo_user as (
--   select id from auth.users where email = (select demo_email from input) limit 1
-- ),
-- target_project as (
--   select id from public.projects where code = (select project_code from input) limit 1
-- ),
-- updated_membership as (
--   update public.memberships m
--   set role = 'admin'
--   where m.project_id = (select id from target_project)
--     and m.user_id = (select id from demo_user)
--   returning m.id
-- )
-- insert into public.memberships (id, project_id, user_id, role)
-- select gen_random_uuid(), tp.id, du.id, 'admin'
-- from target_project tp
-- cross join demo_user du
-- where not exists (
--   select 1
--   from public.memberships m
--   where m.project_id = tp.id
--     and m.user_id = du.id
-- );

-- Verificación rápida
-- select p.code, p.name, m.role, u.email
-- from public.memberships m
-- join public.projects p on p.id = m.project_id
-- join auth.users u on u.id = m.user_id
-- where u.email = 'demo@keito.cl'
-- order by p.code;
