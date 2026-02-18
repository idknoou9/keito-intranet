'use client';

import { useState } from 'react';
import { getSupabaseBrowserClient } from '@/lib/supabaseClient';
import { requestUploadUrl } from '@/lib/workerClient';

interface UploadProps {
  projectId: string;
  projectCode: string;
  moduleName: string;
  onUploaded?: () => void | Promise<void>;
  accept?: string;
}

export function FileUpload({ projectId, projectCode, moduleName, onUploaded, accept }: UploadProps) {
  const supabase = getSupabaseBrowserClient();
  const [status, setStatus] = useState<string>('');
  const [loading, setLoading] = useState(false);

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setLoading(true);
      setStatus('Solicitando URL segura...');

      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) throw new Error('Sesión inválida.');

      const signed = await requestUploadUrl(
        {
          projectId,
          projectCode,
          module: moduleName,
          fileName: file.name,
          mimeType: file.type || 'application/octet-stream',
          fileSize: file.size,
        },
        token
      );

      setStatus('Subiendo archivo...');

      const uploadResponse = await fetch(signed.data.url, {
        method: 'PUT',
        body: file,
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
      });

      if (!uploadResponse.ok) throw new Error('Error al subir archivo.');
      setStatus('Archivo subido correctamente.');
      await onUploaded?.();
    } catch (uploadError) {
      setStatus((uploadError as Error).message);
    } finally {
      setLoading(false);
      event.target.value = '';
    }
  }

  return (
    <div className="space-y-3">
      <label className="block">
        <span className="mb-2 block text-sm font-medium text-slate-700">Seleccionar archivo</span>
        <input
          className="input file:mr-3 file:rounded-full file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
          type="file"
          onChange={handleUpload}
          disabled={loading}
          accept={accept}
        />
      </label>
      {status ? <p className="text-xs text-slate-600">{status}</p> : null}
    </div>
  );
}
