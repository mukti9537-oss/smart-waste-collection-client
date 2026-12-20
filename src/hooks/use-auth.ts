"use client";

import { authClient } from "@/lib/auth-client";
import type { UserRole } from "@/types";

type SessionData = typeof authClient.$Infer.Session;
type SessionUser = SessionData["user"] & { role?: UserRole };

export function useAuthSession() {
  const session = authClient.useSession();
  const user = session.data?.user as SessionUser | undefined;

  return {
    ...session,
    user,
    role: (user?.role ?? null) as UserRole | null,
    isAuthenticated: Boolean(session.data?.session && session.data?.user),
  };
}

export function useHasRole(allowedRoles: UserRole[]) {
  const { role, isPending } = useAuthSession();

  return {
    isPending,
    role,
    allowed: !!role && allowedRoles.includes(role),
  };
}
