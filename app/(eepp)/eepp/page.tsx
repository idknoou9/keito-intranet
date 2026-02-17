import { PageHeader } from '@/components/page-header';
import { FileUpload } from '@/modules/file-upload';
import { requireSession } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabaseClient';

export default async function EeppPage() {
  const user = await requireSession();
  const supabase = await getSupabaseServerClient();

  const membership = await supabase.from('memberships').select('project_id').eq('user_id', user.id).limit(1).maybeSingle();
  const projectId = membership.data?.project_id;
  const project = projectId ? await supabase.from('projects').select('code').eq('id', projectId).single() : null;

  const eepp = projectId
    ? await supabase
        .from('eepp_submissions')
        .select('id, status, updated_at, excel_file_key')
        .eq('project_id', projectId)
        .order('updated_at', { ascending: false })
    : { data: [] };

  return (
    <div>
      <PageHeader title="EEPP" subtitle="Carga de planillas y flujo de estado" />
      {projectId && project?.data ? (
        <section className="card mb-4">
          <h2 className="mb-2 text-sm font-semibold">Subida de Excel de contratista</h2>
          <FileUpload projectId={projectId} projectCode={project.data.code} moduleName="eepp" />
        </section>
      ) : null}
      <section className="card space-y-2 text-sm">
        {(eepp.data ?? []).map((item) => (
          <article key={item.id} className="grid grid-cols-3 items-center gap-2 rounded-md border p-2">
            <span>{item.status}</span>
            <span>{item.updated_at.slice(0, 10)}</span>
            <span className="truncate text-xs text-slate-500">{item.excel_file_key}</span>
          </article>
        ))}
      </section>
    </div>
  );
}
