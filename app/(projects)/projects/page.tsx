import Link from 'next/link';
import { PageHeader } from '@/components/page-header';
import { requireSession } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabaseClient';

export default async function ProjectsPage() {
  const user = await requireSession();
  const supabase = await getSupabaseServerClient();

  const memberships = await supabase.from('memberships').select('project_id, role').eq('user_id', user.id);
  const projectIds = (memberships.data ?? []).map((membership) => membership.project_id);

  const projects = await supabase.from('projects').select('id, code, name, active').in('id', projectIds).order('code');

  return (
    <div>
      <PageHeader title="Proyectos" subtitle="Proyectos asignados según membresía" />
      <div className="space-y-3">
        {(projects.data ?? []).map((project) => {
          const role = memberships.data?.find((membership) => membership.project_id === project.id)?.role;
          return (
            <article key={project.id} className="card flex items-center justify-between">
              <div>
                <p className="font-semibold">{project.code} · {project.name}</p>
                <p className="text-sm text-slate-500">Rol: {role}</p>
              </div>
              <Link href={`/projects/${project.id}`} className="rounded-md border px-3 py-2 text-sm hover:bg-slate-100">Ver detalle</Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
