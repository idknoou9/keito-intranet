import { LogoutButton } from '@/components/logout-button';

export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-[var(--brand-stroke)] pb-5">
      <div>
        <p className="meta-label">Plataforma ITO</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--brand-text)] sm:text-3xl">{title}</h1>
        {subtitle ? <p className="mt-2 max-w-3xl text-sm text-slate-600">{subtitle}</p> : null}
      </div>
      <LogoutButton />
    </header>
  );
}
