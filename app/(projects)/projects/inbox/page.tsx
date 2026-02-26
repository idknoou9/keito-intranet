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
        .limit(150)
    : { data: [] };

  const project = projectId ? await supabase.from('projects').select('code').eq('id', projectId).single() : null;

  return (
    <div>
      <PageHeader title="Inbox" subtitle="Clasificación y control de ingresos" />
      {projectId && project?.data ? (
        <section className="card mb-4">
          <h2 className="text-base font-semibold text-[var(--brand-text)]">Carga segura de archivo</h2>
          <p className="mt-1 text-sm text-slate-500">Sube archivos del inbox al proyecto {project.data.code}.</p>
          <FileUpload projectId={projectId} projectCode={project.data.code} moduleName="inbox" />
        </section>
      ) : null}
      <section className="table-wrap">
        <div className="table-header md:grid-cols-5">
          <span>Título</span>
          <span>Tipo</span>
          <span>Disciplina</span>
          <span>Estado</span>
          <span>Actualizado</span>
        </div>
        {(entries.data ?? []).length === 0 ? (
          <p className="p-4 text-sm text-slate-500">No hay ingresos en inbox para este proyecto.</p>
        ) : (
          (entries.data ?? []).map((entry) => (
            <article key={entry.id} className="table-row md:grid-cols-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Título</p>
                <p className="font-medium text-[var(--brand-text)]">{entry.title}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Tipo</p>
                <p>{entry.type}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Disciplina</p>
                <p>{entry.discipline}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Estado</p>
                <span className="badge border border-blue-200 bg-blue-50 text-blue-700">{entry.status}</span>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Actualizado</p>
                <p>{entry.updated_at.slice(0, 10)}</p>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
