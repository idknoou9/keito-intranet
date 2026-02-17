import { PageHeader } from '@/components/page-header';
import { DownloadButton } from '@/modules/download-button';
import { requireSession } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabaseClient';

export default async function DocumentsPage() {
  const user = await requireSession();
  const supabase = await getSupabaseServerClient();
  const memberships = await supabase.from('memberships').select('project_id').eq('user_id', user.id);
  const projectIds = (memberships.data ?? []).map((item) => item.project_id);

  const versions = await supabase
    .from('document_versions')
    .select('id, project_id, logical_document_id, version, is_current, file_key, updated_at')
    .in('project_id', projectIds)
    .order('updated_at', { ascending: false });

  return (
    <div>
      <PageHeader title="Documentos" subtitle="Gestión de documento lógico y versiones" />
      <section className="card space-y-2 text-sm">
        {(versions.data ?? []).map((document) => (
          <div key={document.id} className="grid grid-cols-6 items-center gap-2 rounded-md border p-2">
            <span>{document.logical_document_id}</span>
            <span>v{document.version}</span>
            <span>{document.is_current ? 'Actual' : 'Histórico'}</span>
            <span>{document.updated_at.slice(0, 10)}</span>
            <span className="truncate text-xs text-slate-500">{document.file_key}</span>
            <DownloadButton fileKey={document.file_key} projectId={document.project_id} />
          </div>
        ))}
      </section>
    </div>
  );
}
