import { PageHeader } from '@/components/page-header';
import { requireSession } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabaseClient';
import { RealtimeFeed } from '@/modules/realtime-feed';

async function getMetrics(userId: string) {
  const supabase = await getSupabaseServerClient();

  const memberships = await supabase.from('memberships').select('project_id').eq('user_id', userId);
  const projectIds = (memberships.data ?? []).map((membership) => membership.project_id);
  if (!projectIds.length) {
    return {
      activeProjects: 0,
      pendingInbox: 0,
      openRdi: 0,
      docsAwaitingReview: 0,
      overdueObservations: 0,
    };
  }

  const [projects, inbox, rdi, docs, overdue] = await Promise.all([
    supabase.from('projects').select('id', { count: 'planned', head: true }).in('id', projectIds).eq('active', true),
    supabase.from('inbox_entries').select('id', { count: 'planned', head: true }).in('project_id', projectIds).eq('status', 'pending'),
    supabase.from('rdi').select('id', { count: 'planned', head: true }).in('project_id', projectIds).in('status', ['open', 'pending']),
    supabase.from('document_versions').select('id', { count: 'planned', head: true }).in('project_id', projectIds).eq('is_current', false),
    supabase.from('rdi').select('id', { count: 'planned', head: true }).in('project_id', projectIds).eq('status', 'overdue'),
  ]);

  return {
    activeProjects: projects.count ?? 0,
    pendingInbox: inbox.count ?? 0,
    openRdi: rdi.count ?? 0,
    docsAwaitingReview: docs.count ?? 0,
    overdueObservations: overdue.count ?? 0,
  };
}

const metricLabels: Record<string, { label: string; note: string }> = {
  activeProjects: { label: 'Proyectos activos', note: 'Obras en ejecución' },
  pendingInbox: { label: 'Inbox pendiente', note: 'Entradas por clasificar' },
  openRdi: { label: 'RDI abiertos', note: 'Observaciones en curso' },
  docsAwaitingReview: { label: 'Docs por revisar', note: 'Versiones no vigentes' },
  overdueObservations: { label: 'Observaciones vencidas', note: 'Prioridad alta' },
};

export default async function DashboardPage() {
  const user = await requireSession();
  const metrics = await getMetrics(user.id);

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Resumen operativo de la ITO" />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Object.entries(metrics).map(([key, value]) => (
          <article key={key} className="card relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(120deg,#1f3f97,#f97316)]" />
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{metricLabels[key]?.label ?? key}</p>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-[var(--brand-text)]">{value}</p>
            <p className="mt-2 text-xs text-slate-500">{metricLabels[key]?.note ?? 'Métrica operativa'}</p>
          </article>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <RealtimeFeed title="RDI realtime" table="rdi" />
        <RealtimeFeed title="Inbox realtime" table="inbox_entries" />
        <RealtimeFeed title="Bitácora realtime" table="bitacora_entries" />
      </div>
    </div>
  );
}
