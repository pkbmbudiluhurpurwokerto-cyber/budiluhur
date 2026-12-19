export const ROLES = {
  SUPER_ADMIN: "super_admin",
  ADMIN_TU: "admin_tu",
  PANITIA_PPDB: "panitia_ppdb",
  KEPALA_SEKOLAH: "kepala_sekolah",
  PENDAFTAR: "pendaftar",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: "Super Admin",
  admin_tu: "Admin TU",
  panitia_ppdb: "Panitia PPDB",
  kepala_sekolah: "Kepala Sekolah",
  pendaftar: "Pendaftar",
};

export const STAFF_ROLES: Role[] = [
  ROLES.SUPER_ADMIN,
  ROLES.ADMIN_TU,
  ROLES.PANITIA_PPDB,
  ROLES.KEPALA_SEKOLAH,
];

const ADMISSION_MANAGER_ROLES: Role[] = [
  ROLES.SUPER_ADMIN,
  ROLES.ADMIN_TU,
  ROLES.PANITIA_PPDB,
];

const SYSTEM_ADMIN_ROLES: Role[] = [
  ROLES.SUPER_ADMIN,
  ROLES.ADMIN_TU,
];

export function isStaff(role: Role): boolean {
  return STAFF_ROLES.includes(role);
}

export function canManage(role: Role): boolean {
  return ADMISSION_MANAGER_ROLES.includes(role);
}

export function isSuperAdmin(role: Role): boolean {
  return role === ROLES.SUPER_ADMIN;
}

export function canManageSystem(role: Role): boolean {
  return SYSTEM_ADMIN_ROLES.includes(role);
}
