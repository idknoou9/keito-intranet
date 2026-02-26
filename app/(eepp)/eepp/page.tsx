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
        .limit(120)
    : { data: [] };

  return (
    <div>
      <PageHeader title="EEPP" subtitle="Carga de planillas y flujo de estado" />
      {projectId && project?.data ? (
        <section className="card mb-4">
          <h2 className="text-base font-semibold text-[var(--brand-text)]">Subida de Excel de contratista</h2>
          <p className="mt-1 text-sm text-slate-500">Proyecto {project.data.code}. El archivo quedará registrado en el gateway seguro.</p>
          <FileUpload projectId={projectId} projectCode={project.data.code} moduleName="eepp" />
        </section>
      ) : null}
      <section className="table-wrap">
        <div className="table-header md:grid-cols-3">
          <span>Estado</span>
          <span>Actualizado</span>
          <span>Archivo</span>
        </div>
        {(eepp.data ?? []).length === 0 ? (
          <p className="p-4 text-sm text-slate-500">No hay presentaciones EEPP registradas.</p>
        ) : (
          (eepp.data ?? []).map((item) => (
            <article key={item.id} className="table-row md:grid-cols-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Estado</p>
                <span className="badge border border-blue-200 bg-blue-50 text-blue-700">{item.status}</span>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Actualizado</p>
                <p>{item.updated_at.slice(0, 10)}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Archivo</p>
                <p className="truncate text-xs text-slate-500">{item.excel_file_key}</p>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
