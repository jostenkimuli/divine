import permissionData from "@/lib/permissions.json";

export type Permission = (typeof permissionData.permissions)[number];

export const allPermissions = permissionData.permissions as Permission[];
export const roleDefinitions = permissionData.roles as Record<string, readonly string[]>;

export class AuthError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "AuthError";
  }
}

export function permissionsForRoles(roles: string[]) {
  const permissions = new Set<string>();

  for (const role of roles) {
    for (const permission of roleDefinitions[role] ?? []) {
      if (permission === "*") {
        allPermissions.forEach((item) => permissions.add(item));
      } else {
        permissions.add(permission);
      }
    }
  }

  return [...permissions];
}

export function hasPermission(
  granted: string[],
  required: string | string[],
  options: { all?: boolean } = {},
) {
  const requiredList = Array.isArray(required) ? required : [required];
  if (requiredList.length === 0) return true;

  if (granted.includes("*")) return true;

  return options.all
    ? requiredList.every((permission) => granted.includes(permission))
    : requiredList.some((permission) => granted.includes(permission));
}

export function assertPermission(granted: string[], required: string | string[]) {
  if (!hasPermission(granted, required)) {
    throw new AuthError(403, "FORBIDDEN", "You do not have permission to perform this action.");
  }
}
