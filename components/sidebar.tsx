'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const links = [
  ['Dashboard', '/dashboard', 'Panel general'],
  ['Proyectos', '/projects', 'Membresías activas'],
  ['R2 Lab', '/projects/lab', 'Pruebas de carga'],
  ['Inbox', '/projects/inbox', 'Ingresos de obra'],
  ['Documentos', '/documents', 'Versionado'],
  ['Bitácora', '/bitacora', 'Registro diario'],
  ['Reuniones', '/meetings', 'Compromisos'],
  ['RDI', '/rdi', 'Observaciones'],
  ['EEPP', '/eepp', 'Estados de pago'],
] as const;

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full lg:sticky lg:top-6 lg:w-72 lg:self-start">
      <div className="rounded-3xl border border-[var(--brand-stroke)] bg-white/90 p-4 shadow-[0_20px_42px_-34px_rgba(17,33,71,0.55)] backdrop-blur sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[linear-gradient(140deg,#1f3f97,#16337f)] text-sm font-bold text-white">
            KI
          </div>
          <div>
            <p className="meta-label">Keito</p>
            <h2 className="text-lg font-semibold text-[var(--brand-text)]">ITO Intranet</h2>
          </div>
        </div>

        <nav className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-1">
          {links.map(([label, href, hint]) => {
            const active =
              pathname === href ||
              (href === '/projects' &&
                pathname.startsWith('/projects/') &&
                !pathname.startsWith('/projects/inbox') &&
                !pathname.startsWith('/projects/lab')) ||
              (href !== '/dashboard' && href !== '/projects' && pathname.startsWith(`${href}/`));
            return (
              <Link
                key={href}
                href={href}
                prefetch
                className={cn(
                  'group rounded-2xl border px-3 py-3 transition',
                  active
                    ? 'border-transparent bg-[linear-gradient(120deg,rgba(31,63,151,0.1),rgba(249,115,22,0.1))] shadow-sm'
                    : 'border-transparent hover:border-[var(--brand-stroke)] hover:bg-slate-50'
                )}
              >
                <p className={cn('text-sm font-semibold', active ? 'text-[var(--brand-primary)]' : 'text-slate-700')}>{label}</p>
                <p className="mt-0.5 text-xs text-slate-500">{hint}</p>
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 rounded-2xl border border-[var(--brand-stroke)] bg-[rgba(31,63,151,0.03)] p-3 text-xs text-slate-600">
          Flujo seguro: Auth Supabase + Worker firmado + R2.
        </div>
      </div>
    </aside>
  );
}
