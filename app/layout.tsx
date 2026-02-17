import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ITO Intranet',
  description: 'Sistema intranet para Inspección Técnica de Obras',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
