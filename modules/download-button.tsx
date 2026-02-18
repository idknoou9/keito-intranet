'use client';

import { useState } from 'react';
import { getSupabaseBrowserClient } from '@/lib/supabaseClient';
import { requestDownloadUrl } from '@/lib/workerClient';

export function DownloadButton({ fileKey, projectId }: { fileKey: string; projectId: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDownload() {
    try {
      setLoading(true);
      setError(null);
      const supabase = getSupabaseBrowserClient();
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error('Sesión inválida.');

      const signed = await requestDownloadUrl(fileKey, projectId, token);
      window.open(signed.data.url, '_blank', 'noopener,noreferrer');
    } catch (downloadError) {
      setError((downloadError as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-1">
      <button onClick={handleDownload} disabled={loading} className="btn btn-secondary w-full text-xs sm:w-auto">
        {loading ? 'Abriendo...' : 'Descargar'}
      </button>
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
