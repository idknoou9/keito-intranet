import { PageHeader } from '@/components/page-header';
import { StatusBadge } from '@/components/status-badge';
import { formatDate } from '@/lib/utils';
import { requireSession } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabaseClient';

export default async function RdiPage() {
  const user = await requireSession();
  const supabase = await getSupabaseServerClient();
  const memberships = await supabase.from('memberships').select('project_id').eq('user_id', user.id);
  const projectIds = memberships.data?.map((membership) => membership.project_id) ?? [];

  const rdi = projectIds.length
    ? await supabase
        .from('rdi')
        .select('id, title, status, due_date, responsible_user_id')
        .in('project_id', projectIds)
        .order('due_date', { ascending: true })
        .limit(160)
    : { data: [] };

  return (
    <div>
      <PageHeader title="RDI / Observaciones" subtitle="Seguimiento, responsables y vencimientos" />
      <section className="table-wrap">
        <div className="table-header md:grid-cols-5">
          <span>Título</span>
          <span>Estado</span>
          <span>Responsable</span>
          <span>Vencimiento</span>
          <span>Acción</span>
        </div>
        {(rdi.data ?? []).length === 0 ? (
          <p className="p-4 text-sm text-slate-500">No hay observaciones registradas.</p>
        ) : (
          (rdi.data ?? []).map((item) => (
            <article key={item.id} className="table-row md:grid-cols-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Título</p>
                <p className="font-medium text-[var(--brand-text)]">{item.title}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Estado</p>
                <StatusBadge status={(item.status as 'open' | 'pending' | 'closed' | 'overdue') ?? 'open'} />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Responsable</p>
                <p>{item.responsible_user_id}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Vencimiento</p>
                <p>{formatDate(item.due_date)}</p>
              </div>
              <div>
                <button className="btn btn-ghost text-xs">Cambiar estado</button>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
