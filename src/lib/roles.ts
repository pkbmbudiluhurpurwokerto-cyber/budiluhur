export const ROLES = {
  SUPER_ADMIN: "super_admin",
  ADMIN_TU: "admin_tu",
  KEPALA_SEKOLAH: "kepala_sekolah",
  PENDAFTAR: "pendaftar",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: "Super Admin",
  admin_tu: "Admin TU",
  kepala_sekolah: "Kepala Sekolah",
  pendaftar: "Pendaftar",
};

export const STAFF_ROLES: Role[] = [ROLES.SUPER_ADMIN, ROLES.ADMIN_TU, ROLES.KEPALA_SEKOLAH];
const ADMIN_ROLES: Role[] = [ROLES.SUPER_ADMIN, ROLES.ADMIN_TU];

export function isStaff(role: Role): boolean {
  return STAFF_ROLES.includes(role);
}

export function canManage(role: Role): boolean {
  return ADMIN_ROLES.includes(role);
}
