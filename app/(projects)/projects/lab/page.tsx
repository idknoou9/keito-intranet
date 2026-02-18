import { PageHeader } from '@/components/page-header';
import { requireSession } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabaseClient';
import { DownloadButton } from '@/modules/download-button';
import { R2UploadLab } from '@/modules/r2-upload-lab';

export default async function R2LabPage() {
  const user = await requireSession();
  const supabase = await getSupabaseServerClient();

  const memberships = await supabase.from('memberships').select('project_id').eq('user_id', user.id);
  const projectIds = (memberships.data ?? []).map((membership) => membership.project_id);

  const [projects, files, inboxCount, rdiCount, bitacoraCount, docsCount] = projectIds.length
    ? await Promise.all([
        supabase.from('projects').select('id, code, name').in('id', projectIds).order('code'),
        supabase
          .from('storage_metadata')
          .select('id, project_id, module, file_key, mime_type, file_size, updated_at')
          .in('project_id', projectIds)
          .order('updated_at', { ascending: false })
          .limit(40),
        supabase.from('inbox_entries').select('id', { count: 'planned', head: true }).in('project_id', projectIds),
        supabase.from('rdi').select('id', { count: 'planned', head: true }).in('project_id', projectIds),
        supabase.from('bitacora_entries').select('id', { count: 'planned', head: true }).in('project_id', projectIds),
        supabase.from('document_versions').select('id', { count: 'planned', head: true }).in('project_id', projectIds),
      ])
    : [
        { data: [] as Array<{ id: string; code: string; name: string }> },
        {
          data: [] as Array<{
            id: string;
            project_id: string;
            module: string;
            file_key: string;
            mime_type: string;
            file_size: number;
            updated_at: string;
          }>,
        },
        { count: 0 },
        { count: 0 },
        { count: 0 },
        { count: 0 },
      ];

  const projectCodeById = new Map((projects.data ?? []).map((project) => [project.id, project.code]));

  return (
    <div>
      <PageHeader title="R2 / Supabase Lab" subtitle="Pruebas rápidas de almacenamiento y estado de datos por proyecto" />

      {(projects.data ?? []).length === 0 ? (
        <p className="empty-state">No tienes proyectos asignados para ejecutar pruebas.</p>
      ) : (
        <div className="space-y-4">
          <R2UploadLab projects={projects.data ?? []} />

          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <article className="card">
              <p className="meta-label">Supabase</p>
              <p className="mt-2 text-2xl font-semibold text-[var(--brand-text)]">{inboxCount.count ?? 0}</p>
              <p className="mt-1 text-xs text-slate-500">Entradas Inbox</p>
            </article>
            <article className="card">
              <p className="meta-label">Supabase</p>
              <p className="mt-2 text-2xl font-semibold text-[var(--brand-text)]">{rdiCount.count ?? 0}</p>
              <p className="mt-1 text-xs text-slate-500">Observaciones RDI</p>
            </article>
            <article className="card">
              <p className="meta-label">Supabase</p>
              <p className="mt-2 text-2xl font-semibold text-[var(--brand-text)]">{bitacoraCount.count ?? 0}</p>
              <p className="mt-1 text-xs text-slate-500">Registros Bitácora</p>
            </article>
            <article className="card">
              <p className="meta-label">Supabase</p>
              <p className="mt-2 text-2xl font-semibold text-[var(--brand-text)]">{docsCount.count ?? 0}</p>
              <p className="mt-1 text-xs text-slate-500">Versiones Documento</p>
            </article>
          </section>

          <section className="table-wrap">
            <div className="table-header md:grid-cols-6">
              <span>Proyecto</span>
              <span>Módulo</span>
              <span>Archivo</span>
              <span>Tipo</span>
              <span>Peso</span>
              <span>Acción</span>
            </div>
            {(files.data ?? []).length === 0 ? (
              <p className="p-4 text-sm text-slate-500">No hay archivos en storage_metadata para tus proyectos.</p>
            ) : (
              (files.data ?? []).map((file) => (
                <article key={file.id} className="table-row md:grid-cols-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Proyecto</p>
                    <p className="font-medium text-[var(--brand-text)]">{projectCodeById.get(file.project_id) ?? file.project_id}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Módulo</p>
                    <span className="badge border border-blue-200 bg-blue-50 text-blue-700">{file.module}</span>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Archivo</p>
                    <p className="truncate text-xs text-slate-600">{file.file_key}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Tipo</p>
                    <p className="text-xs text-slate-600">{file.mime_type}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Peso</p>
                    <p>{Math.max(1, Math.round(file.file_size / 1024))} KB</p>
                  </div>
                  <div>
                    <DownloadButton fileKey={file.file_key} projectId={file.project_id} />
                  </div>
                </article>
              ))
            )}
          </section>
        </div>
      )}
    </div>
  );
}
