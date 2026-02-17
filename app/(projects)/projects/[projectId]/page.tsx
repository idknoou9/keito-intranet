import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/page-header';
import { requireSession } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabaseClient';

export default async function ProjectOverviewPage({ params }: { params: { projectId: string } }) {
  const user = await requireSession();
  const supabase = await getSupabaseServerClient();

  const membership = await supabase
    .from('memberships')
    .select('role')
    .eq('project_id', params.projectId)
    .eq('user_id', user.id)
    .maybeSingle();

  if (!membership.data) {
    notFound();
  }

  const project = await supabase.from('projects').select('id, code, name, active').eq('id', params.projectId).single();

  return (
    <div>
      <PageHeader title="Resumen de proyecto" subtitle="Vista general y permisos" />
      <article className="card space-y-2">
        <p><strong>Código:</strong> {project.data.code}</p>
        <p><strong>Nombre:</strong> {project.data.name}</p>
        <p><strong>Estado:</strong> {project.data.active ? 'Activo' : 'Inactivo'}</p>
        <p><strong>Rol actual:</strong> {membership.data.role}</p>
      </article>
    </div>
  );
}
