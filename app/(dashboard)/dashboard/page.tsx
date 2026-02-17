import { PageHeader } from '@/components/page-header';
import { requireSession } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabaseClient';
import { RealtimeFeed } from '@/modules/realtime-feed';

async function getMetrics(userId: string) {
  const supabase = await getSupabaseServerClient();

  const memberships = await supabase.from('memberships').select('project_id').eq('user_id', userId);
  const projectIds = (memberships.data ?? []).map((membership) => membership.project_id);

  const [projects, inbox, rdi, docs, overdue] = await Promise.all([
    supabase.from('projects').select('id', { count: 'exact', head: true }).in('id', projectIds).eq('active', true),
    supabase.from('inbox_entries').select('id', { count: 'exact', head: true }).in('project_id', projectIds).eq('status', 'pending'),
    supabase.from('rdi').select('id', { count: 'exact', head: true }).in('project_id', projectIds).in('status', ['open', 'pending']),
    supabase.from('document_versions').select('id', { count: 'exact', head: true }).in('project_id', projectIds).eq('is_current', false),
    supabase.from('rdi').select('id', { count: 'exact', head: true }).in('project_id', projectIds).eq('status', 'overdue'),
  ]);

  return {
    activeProjects: projects.count ?? 0,
    pendingInbox: inbox.count ?? 0,
    openRdi: rdi.count ?? 0,
    docsAwaitingReview: docs.count ?? 0,
    overdueObservations: overdue.count ?? 0,
  };
}

export default async function DashboardPage() {
  const user = await requireSession();
  const metrics = await getMetrics(user.id);

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Resumen operativo de la ITO" />
      <div className="mb-6 grid gap-4 md:grid-cols-5">
        {Object.entries(metrics).map(([key, value]) => (
          <article key={key} className="card">
            <p className="text-xs uppercase text-slate-500">{key}</p>
            <p className="mt-2 text-2xl font-semibold">{value}</p>
          </article>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <RealtimeFeed title="RDI realtime" table="rdi" />
        <RealtimeFeed title="Inbox realtime" table="inbox_entries" />
        <RealtimeFeed title="Bitácora realtime" table="bitacora_entries" />
      </div>
    </div>
  );
}
