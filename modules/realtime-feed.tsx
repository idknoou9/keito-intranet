'use client';

import { useEffect, useState } from 'react';
import { getSupabaseBrowserClient } from '@/lib/supabaseClient';

export function RealtimeFeed({ table, title }: { table: 'rdi' | 'inbox_entries' | 'bitacora_entries'; title: string }) {
  const supabase = getSupabaseBrowserClient();
  const [events, setEvents] = useState<string[]>([]);

  useEffect(() => {
    const channel = supabase
      .channel(`${table}-events`)
      .on('postgres_changes', { event: '*', schema: 'public', table }, (payload) => {
        setEvents((prev) => [`${payload.eventType} #${String(payload.new?.id ?? payload.old?.id ?? '')}`, ...prev].slice(0, 5));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, table]);

  return (
    <section className="card">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">{title}</h2>
      {events.length === 0 ? <p className="text-sm text-slate-500">Sin actividad en tiempo real.</p> : null}
      <ul className="space-y-2 text-sm">
        {events.map((event, index) => (
          <li key={`${event}-${index}`} className="rounded-md border border-slate-200 p-2">
            {event}
          </li>
        ))}
      </ul>
    </section>
  );
}
