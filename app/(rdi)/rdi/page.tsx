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

  const rdi = await supabase
    .from('rdi')
    .select('id, title, status, due_date, responsible_user_id')
    .in('project_id', projectIds)
    .order('due_date', { ascending: true });

  return (
    <div>
      <PageHeader title="RDI / Observaciones" subtitle="Seguimiento, responsables y vencimientos" />
      <section className="card space-y-2 text-sm">
        {(rdi.data ?? []).map((item) => (
          <div key={item.id} className="grid grid-cols-5 items-center gap-2 rounded-md border p-2">
            <span>{item.title}</span>
            <StatusBadge status={(item.status as 'open' | 'pending' | 'closed' | 'overdue') ?? 'open'} />
            <span>{item.responsible_user_id}</span>
            <span>{formatDate(item.due_date)}</span>
            <button className="rounded-md border px-2 py-1 text-xs">Cambiar estado</button>
          </div>
        ))}
      </section>
    </div>
  );
}
