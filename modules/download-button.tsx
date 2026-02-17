'use client';

import { getSupabaseBrowserClient } from '@/lib/supabaseClient';
import { requestDownloadUrl } from '@/lib/workerClient';

export function DownloadButton({ fileKey, projectId }: { fileKey: string; projectId: string }) {
  async function handleDownload() {
    const supabase = getSupabaseBrowserClient();
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) return;

    const signed = await requestDownloadUrl(fileKey, projectId, token);
    window.open(signed.data.url, '_blank', 'noopener,noreferrer');
  }

  return (
    <button onClick={handleDownload} className="rounded-md border border-slate-300 px-2 py-1 text-xs hover:bg-slate-100">
      Descargar
    </button>
  );
}
