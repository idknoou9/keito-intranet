-- Índices recomendados para acelerar cambios de pestaña y listados por proyecto/usuario.
-- Ejecutar en Supabase SQL Editor.

create index if not exists idx_memberships_user_project on public.memberships (user_id, project_id);
create index if not exists idx_memberships_project_user on public.memberships (project_id, user_id);

create index if not exists idx_projects_active on public.projects (active);

create index if not exists idx_inbox_entries_project_status_updated
  on public.inbox_entries (project_id, status, updated_at desc);

create index if not exists idx_document_versions_project_current_updated
  on public.document_versions (project_id, is_current, updated_at desc);

create index if not exists idx_bitacora_entries_project_updated
  on public.bitacora_entries (project_id, updated_at desc);

create index if not exists idx_meetings_project_due
  on public.meetings (project_id, due_date);

create index if not exists idx_rdi_project_status_due
  on public.rdi (project_id, status, due_date);

create index if not exists idx_eepp_project_updated
  on public.eepp_submissions (project_id, updated_at desc);

create index if not exists idx_storage_metadata_project_module_updated
  on public.storage_metadata (project_id, module, updated_at desc);

create index if not exists idx_file_access_logs_project_file_updated
  on public.file_access_logs (project_id, file_key, updated_at desc);

analyze public.memberships;
analyze public.projects;
analyze public.inbox_entries;
analyze public.document_versions;
analyze public.bitacora_entries;
analyze public.meetings;
analyze public.rdi;
analyze public.eepp_submissions;
analyze public.storage_metadata;
analyze public.file_access_logs;
