import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/page-header';
import { requireSession } from '@/lib/auth';
import { getRoleLabel } from '@/lib/permissions';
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
  if (!project.data) {
    notFound();
  }

  return (
    <div>
      <PageHeader title="Resumen de proyecto" subtitle="Vista general y permisos" />
      <article className="card grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-[var(--brand-stroke)] bg-[rgba(31,63,151,0.03)] p-4">
          <p className="meta-label">Código</p>
          <p className="mt-1 text-lg font-semibold text-[var(--brand-text)]">{project.data.code}</p>
        </div>
        <div className="rounded-xl border border-[var(--brand-stroke)] bg-[rgba(31,63,151,0.03)] p-4">
          <p className="meta-label">Nombre</p>
          <p className="mt-1 text-lg font-semibold text-[var(--brand-text)]">{project.data.name}</p>
        </div>
        <div className="rounded-xl border border-[var(--brand-stroke)] bg-[rgba(31,63,151,0.03)] p-4">
          <p className="meta-label">Estado</p>
          <p className="mt-1 text-sm font-medium text-slate-700">{project.data.active ? 'Activo' : 'Inactivo'}</p>
        </div>
        <div className="rounded-xl border border-[var(--brand-stroke)] bg-[rgba(249,115,22,0.06)] p-4">
          <p className="meta-label">Rol actual</p>
          <p className="mt-1 text-sm font-medium text-slate-700">{getRoleLabel(membership.data.role)}</p>
        </div>
      </article>
    </div>
  );
}
