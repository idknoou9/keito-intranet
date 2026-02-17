export type UserRole = 'admin' | 'manager' | 'inspector' | 'viewer' | 'contractor';

export type Status = 'open' | 'pending' | 'closed' | 'overdue';

export interface Project {
  id: string;
  code: string;
  name: string;
  active: boolean;
}

export interface DashboardMetrics {
  activeProjects: number;
  pendingInbox: number;
  openRdi: number;
  docsAwaitingReview: number;
  overdueObservations: number;
}

export interface WorkerResponse<T> {
  success: boolean;
  data: T;
  requestId: string;
}

export interface SignedUrlPayload {
  url: string;
  expiresIn: number;
  key: string;
}
