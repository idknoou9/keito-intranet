import Link from 'next/link';
import { PageHeader } from '@/components/page-header';
import { requireSession } from '@/lib/auth';
import { getRoleLabel } from '@/lib/permissions';
import { getSupabaseServerClient } from '@/lib/supabaseClient';

export default async function ProjectsPage() {
  const user = await requireSession();
  const supabase = await getSupabaseServerClient();

  const memberships = await supabase.from('memberships').select('project_id, role').eq('user_id', user.id);
  const projectIds = (memberships.data ?? []).map((membership) => membership.project_id);

  const projects = projectIds.length
    ? await supabase.from('projects').select('id, code, name, active').in('id', projectIds).order('code').limit(120)
    : { data: [] };

  return (
    <div>
      <PageHeader title="Proyectos" subtitle="Proyectos asignados según membresía" />
      {(projects.data ?? []).length === 0 ? (
        <p className="empty-state">No tienes proyectos asignados en este momento.</p>
      ) : (
        <div className="grid gap-3 xl:grid-cols-2">
          {(projects.data ?? []).map((project) => {
            const role = memberships.data?.find((membership) => membership.project_id === project.id)?.role;
            return (
              <article key={project.id} className="card flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="meta-label">{project.code}</p>
                  <p className="mt-1 text-lg font-semibold text-[var(--brand-text)]">{project.name}</p>
                  <p className="mt-1 text-sm text-slate-500">Rol: {getRoleLabel(role)}</p>
                </div>
                <Link href={`/projects/${project.id}`} className="btn btn-secondary text-sm">
                  Ver detalle
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
