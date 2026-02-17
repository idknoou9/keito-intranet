import { cn } from '@/lib/utils';
import type { Status } from '@/types/models';

const statusMap: Record<Status, string> = {
  open: 'bg-amber-100 text-amber-700',
  pending: 'bg-indigo-100 text-indigo-700',
  closed: 'bg-emerald-100 text-emerald-700',
  overdue: 'bg-red-100 text-red-700',
};

export function StatusBadge({ status }: { status: Status }) {
  return <span className={cn('badge', statusMap[status])}>{status}</span>;
}
