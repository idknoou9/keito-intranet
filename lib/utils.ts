import { clsx } from 'clsx';

export function cn(...classes: Array<string | undefined | false>) {
  return clsx(classes);
}

export function formatDate(date: string | null) {
  if (!date) return '—';
  return new Intl.DateTimeFormat('es-CL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(date));
}

export function buildStoragePath(projectCode: string, module: string, originalName: string, id: string, now = new Date()) {
  const yyyy = String(now.getUTCFullYear());
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const sanitized = originalName.replace(/[^a-zA-Z0-9._-]/g, '-');
  return `obras/${projectCode}/${module}/${yyyy}/${mm}/${id}-${sanitized}`;
}
