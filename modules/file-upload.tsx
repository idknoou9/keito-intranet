'use client';

import { useState } from 'react';
import { getSupabaseBrowserClient } from '@/lib/supabaseClient';
import { requestUploadUrl } from '@/lib/workerClient';

interface UploadProps {
  projectId: string;
  projectCode: string;
  moduleName: string;
}

export function FileUpload({ projectId, projectCode, moduleName }: UploadProps) {
  const supabase = getSupabaseBrowserClient();
  const [status, setStatus] = useState<string>('');

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setStatus('Solicitando URL segura...');

    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;
    if (!token) {
      setStatus('Sesión inválida.');
      return;
    }

    const signed = await requestUploadUrl(
      {
        projectId,
        projectCode,
        module: moduleName,
        fileName: file.name,
        mimeType: file.type,
        fileSize: file.size,
      },
      token
    );

    setStatus('Subiendo archivo...');

    const uploadResponse = await fetch(signed.data.url, {
      method: 'PUT',
      body: file,
      headers: { 'Content-Type': file.type },
    });

    if (!uploadResponse.ok) {
      setStatus('Error al subir archivo.');
      return;
    }

    setStatus('Archivo subido correctamente.');
  }

  return (
    <div className="space-y-2">
      <input className="block w-full text-sm" type="file" onChange={handleUpload} />
      {status ? <p className="text-xs text-slate-600">{status}</p> : null}
    </div>
  );
}
