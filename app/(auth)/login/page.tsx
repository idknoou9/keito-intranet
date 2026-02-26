'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSupabaseBrowserClient } from '@/lib/supabaseClient';

export default function LoginPage() {
  const router = useRouter();
  const supabase = getSupabaseBrowserClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }

    router.replace('/dashboard');
    router.refresh();
  }

  return (
    <form className="card w-full max-w-md space-y-4 self-center" onSubmit={onSubmit}>
      <div>
        <p className="meta-label">Acceso</p>
        <h2 className="mt-1 text-2xl font-semibold text-[var(--brand-text)]">Ingreso a intranet</h2>
      </div>
      <label className="block text-sm font-medium text-slate-700">
        Correo
        <input className="input mt-1.5" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <label className="block text-sm font-medium text-slate-700">
        Contraseña
        <input className="input mt-1.5" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </label>
      {error ? <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}
      <button disabled={loading} className="btn btn-primary w-full py-2.5 disabled:opacity-70">
        {loading ? 'Ingresando...' : 'Ingresar'}
      </button>
    </form>
  );
}
