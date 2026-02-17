import { PageHeader } from '@/components/page-header';
import { FileUpload } from '@/modules/file-upload';
import { requireSession } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabaseClient';

export default async function InboxPage() {
  const user = await requireSession();
  const supabase = await getSupabaseServerClient();

  const memberships = await supabase.from('memberships').select('project_id').eq('user_id', user.id).limit(1).maybeSingle();
  const projectId = memberships.data?.project_id;

  const entries = projectId
    ? await supabase
        .from('inbox_entries')
        .select('id, title, type, discipline, status, updated_at')
        .eq('project_id', projectId)
        .order('updated_at', { ascending: false })
    : { data: [] };

  const project = projectId ? await supabase.from('projects').select('code').eq('id', projectId).single() : null;

  return (
    <div>
      <PageHeader title="Inbox" subtitle="Clasificación y control de ingresos" />
      {projectId && project?.data ? (
        <section className="card mb-4">
          <h2 className="mb-2 text-sm font-semibold">Carga segura de archivo</h2>
          <FileUpload projectId={projectId} projectCode={project.data.code} moduleName="inbox" />
        </section>
      ) : null}
      <section className="card">
        <div className="grid grid-cols-5 gap-2 border-b pb-2 text-xs font-semibold uppercase text-slate-500">
          <span>Título</span><span>Tipo</span><span>Disciplina</span><span>Estado</span><span>Actualizado</span>
        </div>
        <div className="space-y-2 pt-3 text-sm">
          {(entries.data ?? []).map((entry) => (
            <div key={entry.id} className="grid grid-cols-5 gap-2 rounded-md border p-2">
              <span>{entry.title}</span><span>{entry.type}</span><span>{entry.discipline}</span><span>{entry.status}</span><span>{entry.updated_at.slice(0, 10)}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
