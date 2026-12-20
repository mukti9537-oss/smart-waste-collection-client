import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

const ROLE_DASHBOARD: Record<string, string> = {
  CUSTOMER: "/dashboard",
  OPERATOR: "/operator/dashboard",
  ADMIN: "/admin/dashboard",
};

function isAllowedRolePath(role: string, pathname: string): boolean {
  if (pathname.startsWith("/admin")) return role === "ADMIN";
  if (pathname.startsWith("/operator")) return role === "OPERATOR";
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) return role === "CUSTOMER";
  return false;
}

export async function proxy(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const { pathname } = request.nextUrl;

  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const role = (session.user as { role?: string }).role ?? "CUSTOMER";

  if (!isAllowedRolePath(role, pathname)) {
    const accessDeniedUrl = new URL("/access-denied", request.url);
    accessDeniedUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(accessDeniedUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/operator/:path*", "/admin/:path*"],
};
