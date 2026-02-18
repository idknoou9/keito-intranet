import { PageHeader } from '@/components/page-header';
import { StatusBadge } from '@/components/status-badge';
import { formatDate } from '@/lib/utils';
import { requireSession } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabaseClient';

export default async function MeetingsPage() {
  const user = await requireSession();
  const supabase = await getSupabaseServerClient();
  const memberships = await supabase.from('memberships').select('project_id').eq('user_id', user.id);
  const projectIds = memberships.data?.map((membership) => membership.project_id) ?? [];

  const meetings = projectIds.length
    ? await supabase
        .from('meetings')
        .select('id, summary, status, due_date')
        .in('project_id', projectIds)
        .order('due_date', { ascending: true })
        .limit(160)
    : { data: [] };

  return (
    <div>
      <PageHeader title="Reuniones" subtitle="Minutas, tareas y fechas de cumplimiento" />
      <section className="table-wrap">
        <div className="table-header md:grid-cols-4">
          <span>Resumen</span>
          <span>Estado</span>
          <span>Fecha</span>
          <span>Acción</span>
        </div>
        {(meetings.data ?? []).length === 0 ? (
          <p className="p-4 text-sm text-slate-500">No hay reuniones registradas.</p>
        ) : (
          (meetings.data ?? []).map((meeting) => (
            <article key={meeting.id} className="table-row md:grid-cols-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Resumen</p>
                <p className="font-medium text-[var(--brand-text)]">{meeting.summary}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Estado</p>
                <StatusBadge status={(meeting.status as 'open' | 'pending' | 'closed' | 'overdue') ?? 'pending'} />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">Fecha</p>
                <p>{formatDate(meeting.due_date)}</p>
              </div>
              <div>
                <button className="btn btn-ghost text-xs">Ver tareas</button>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
