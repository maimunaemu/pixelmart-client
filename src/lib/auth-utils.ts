export const roles = ["admin", "seller", "buyer"] as const;

export type Role = (typeof roles)[number];

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && roles.some((role) => role === value);
}

export function getRole(user: unknown): Role {
  if (typeof user !== "object" || user === null || !("role" in user)) {
    return "buyer";
  }

  const role = user.role;
  return isRole(role) ? role : "buyer";
}

export function isBlocked(user: unknown): boolean {
  return (
    typeof user === "object" &&
    user !== null &&
    "status" in user &&
    user.status === "blocked"
  );
}

export function dashboardPath(role: Role) {
  return `/dashboard/${role}`;
}

export function safeRedirectTo(
  requestedPath: string | null,
  role: Role,
): string {
  if (
    !requestedPath ||
    !requestedPath.startsWith("/") ||
    requestedPath.startsWith("//")
  ) {
    return dashboardPath(role);
  }

  const pathname = requestedPath.split(/[?#]/, 1)[0];
  if (pathname === "/login" || pathname === "/register") {
    return dashboardPath(role);
  }

  return requestedPath;
}
