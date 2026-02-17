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

  const meetings = await supabase
    .from('meetings')
    .select('id, summary, status, due_date')
    .in('project_id', projectIds)
    .order('due_date', { ascending: true });

  return (
    <div>
      <PageHeader title="Reuniones" subtitle="Minutas, tareas y fechas de cumplimiento" />
      <section className="card space-y-2 text-sm">
        {(meetings.data ?? []).map((meeting) => (
          <article key={meeting.id} className="grid grid-cols-4 items-center gap-2 rounded-md border p-2">
            <span>{meeting.summary}</span>
            <StatusBadge status={(meeting.status as 'open' | 'pending' | 'closed' | 'overdue') ?? 'pending'} />
            <span>{formatDate(meeting.due_date)}</span>
            <button className="rounded-md border px-2 py-1 text-xs">Ver tareas</button>
          </article>
        ))}
      </section>
    </div>
  );
}
