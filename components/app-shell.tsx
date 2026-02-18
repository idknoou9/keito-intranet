import { Sidebar } from '@/components/sidebar';

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px] flex-col gap-4 px-3 py-4 sm:px-4 sm:py-5 lg:flex-row lg:gap-6 lg:px-6">
        <Sidebar />
        <main className="flex-1 rounded-3xl border border-[var(--brand-stroke)] bg-white/90 p-4 shadow-[0_28px_50px_-36px_rgba(17,33,71,0.55)] backdrop-blur sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
