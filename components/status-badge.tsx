import { cn } from '@/lib/utils';
import type { Status } from '@/types/models';

const statusMap: Record<Status, string> = {
  open: 'border-amber-200 bg-amber-50 text-amber-700',
  pending: 'border-blue-200 bg-blue-50 text-blue-700',
  closed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  overdue: 'border-red-200 bg-red-50 text-red-700',
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={cn('badge border', statusMap[status])}>
      {status === 'open' && 'Abierto'}
      {status === 'pending' && 'Pendiente'}
      {status === 'closed' && 'Cerrado'}
      {status === 'overdue' && 'Atrasado'}
    </span>
  );
}
