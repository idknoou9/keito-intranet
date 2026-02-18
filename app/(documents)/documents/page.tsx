import { PageHeader } from '@/components/page-header';
import { DownloadButton } from '@/modules/download-button';
import { requireSession } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabaseClient';

export default async function DocumentsPage() {
  const user = await requireSession();
  const supabase = await getSupabaseServerClient();
  const memberships = await supabase.from('memberships').select('project_id').eq('user_id', user.id);
  const projectIds = (memberships.data ?? []).map((item) => item.project_id);

  const versions = projectIds.length
    ? await supabase
        .from('document_versions')
        .select('id, project_id, logical_document_id, version, is_current, file_key, updated_at')
        .in('project_id', projectIds)
        .order('updated_at', { ascending: false })
        .limit(200)
    : { data: [] };

  return (
    <div>
      <PageHeader title="Documentos" subtitle="Gestión de documento lógico y versiones" />
      <section className="table-wrap">
        <div className="table-header md:grid-cols-6">
          <span>Documento</span>
          <span>Versión</span>
          <span>Estado</span>
          <span>Actualizado</span>
          <span>Archivo</span>
          <span>Acción</span>
        </div>
        {(versions.data ?? []).length === 0 ? (
          <p className="p-4 text-sm text-slate-500">No se encontraron versiones documentales.</p>
        ) : (
          (versions.data ?? []).map((document) => (
            <article key={document.id} className="table-row md:grid-cols-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Documento</p>
                <p className="font-medium text-[var(--brand-text)]">{document.logical_document_id}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Versión</p>
                <p>v{document.version}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Estado</p>
                <span
                  className={`badge border ${
                    document.is_current ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-amber-200 bg-amber-50 text-amber-700'
                  }`}
                >
                  {document.is_current ? 'Actual' : 'Histórico'}
                </span>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Actualizado</p>
                <p>{document.updated_at.slice(0, 10)}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Archivo</p>
                <p className="truncate text-xs text-slate-500">{document.file_key}</p>
              </div>
              <div>
                <DownloadButton fileKey={document.file_key} projectId={document.project_id} />
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
