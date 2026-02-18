export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="w-full max-w-5xl rounded-[2rem] border border-[var(--brand-stroke)] bg-white/85 p-4 shadow-[0_34px_60px_-42px_rgba(17,33,71,0.55)] backdrop-blur sm:p-8">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <section className="rounded-3xl bg-[linear-gradient(145deg,#1f3f97,#16337f)] p-6 text-white sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-100">Keito</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Inspección Técnica de Obras</h1>
            <p className="mt-4 max-w-md text-sm text-blue-100 sm:text-base">
              Plataforma interna para controlar documentación, observaciones y cumplimiento en terreno.
            </p>
            <div className="mt-6 flex items-center gap-3 text-sm text-blue-100">
              <span className="inline-flex h-2.5 w-2.5 rounded-full bg-orange-300" />
              Flujo seguro, ordenado y auditable.
            </div>
          </section>
          {children}
        </div>
      </div>
    </div>
  );
}
