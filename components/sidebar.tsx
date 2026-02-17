import Link from 'next/link';

const links = [
  ['Dashboard', '/dashboard'],
  ['Proyectos', '/projects'],
  ['Inbox', '/projects/inbox'],
  ['Documentos', '/documents'],
  ['Bitácora', '/bitacora'],
  ['Reuniones', '/meetings'],
  ['RDI', '/rdi'],
  ['EEPP', '/eepp'],
];

export function Sidebar() {
  return (
    <aside className="w-64 border-r border-slate-200 bg-white p-4">
      <h2 className="mb-4 text-lg font-semibold">ITO Intranet</h2>
      <nav className="space-y-1">
        {links.map(([label, href]) => (
          <Link key={href} href={href} className="block rounded-md px-3 py-2 text-sm hover:bg-slate-100">
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
