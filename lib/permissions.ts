import type { UserRole } from '@/types/models';

const roleWeight: Record<UserRole, number> = {
  viewer: 1,
  contractor: 2,
  inspector: 3,
  manager: 4,
  admin: 5,
};

export function canEdit(role: UserRole) {
  return roleWeight[role] >= roleWeight.inspector;
}

export function canApprove(role: UserRole) {
  return roleWeight[role] >= roleWeight.manager;
}

export function isAdmin(role: UserRole) {
  return role === 'admin';
}

const roleLabel: Record<UserRole, string> = {
  admin: 'Dueño (admin)',
  manager: 'Gestor',
  inspector: 'ITO inspector',
  contractor: 'Contratista',
  viewer: 'Solo lectura',
};

export function getRoleLabel(role?: UserRole | null) {
  if (!role) return 'Sin rol';
  return roleLabel[role];
}
