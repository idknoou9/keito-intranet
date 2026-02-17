import { PageHeader } from '@/components/page-header';
import { DownloadButton } from '@/modules/download-button';
import { requireSession } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabaseClient';

export default async function BitacoraPage() {
  const user = await requireSession();
  const supabase = await getSupabaseServerClient();
  const memberships = await supabase.from('memberships').select('project_id').eq('user_id', user.id);
  const projectIds = memberships.data?.map((membership) => membership.project_id) ?? [];

  const entries = await supabase
    .from('bitacora_entries')
    .select('id, project_id, notes, photo_key, updated_at')
    .in('project_id', projectIds)
    .order('updated_at', { ascending: false });

  return (
    <div>
      <PageHeader title="Bitácora" subtitle="Registro diario con fotos y actividad" />
      <section className="card space-y-2 text-sm">
        {(entries.data ?? []).map((entry) => (
          <article key={entry.id} className="space-y-2 rounded-md border p-3">
            <p>{entry.notes}</p>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500">{entry.updated_at.slice(0, 16).replace('T', ' ')}</span>
              {entry.photo_key ? <DownloadButton fileKey={entry.photo_key} projectId={entry.project_id} /> : null}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
