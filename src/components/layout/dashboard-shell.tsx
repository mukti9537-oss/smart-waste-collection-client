import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

interface NavItem {
  href: string;
  label: string;
}

const NAV_ITEMS: Record<UserRole, NavItem[]> = {
  CUSTOMER: [
    { href: "/dashboard", label: "Overview" },
    { href: "/dashboard/requests", label: "My Requests" },
    { href: "/dashboard/payments", label: "Payments" },
    { href: "/dashboard/notifications", label: "Notifications" },
  ],
  OPERATOR: [
    { href: "/operator/dashboard", label: "Overview" },
    { href: "/operator/dashboard/assignments", label: "Assignments" },
    { href: "/operator/dashboard/collections", label: "Collections" },
  ],
  ADMIN: [
    { href: "/admin/dashboard", label: "Overview" },
    { href: "/admin/dashboard/operators", label: "Operators" },
    { href: "/admin/dashboard/requests", label: "Requests" },
    { href: "/admin/dashboard/categories", label: "Categories" },
    { href: "/admin/dashboard/areas", label: "Areas" },
  ],
};

interface DashboardShellProps {
  role: UserRole;
  title: string;
  description?: string;
  children: ReactNode;
}

export function DashboardShell({ role, title, description, children }: DashboardShellProps) {
  const navItems = NAV_ITEMS[role];

  return (
    <div className="bg-[linear-gradient(115deg,#10182e_0%,#182033_28%,#3a2a2a_52%,#7a412d_76%,#b45a2d_100%)] pt-24 text-white">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[240px_1fr] lg:px-8">
        <aside className="self-start rounded-2xl border border-white/10 bg-white/[0.05] p-3 backdrop-blur">
          <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "whitespace-nowrap rounded-xl px-3 py-2.5 text-sm text-white/72 transition-colors hover:bg-white/[0.06] hover:text-white"
                )}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/"
              className="whitespace-nowrap rounded-xl px-3 py-2.5 text-sm text-[#e7b48f] transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              Back to Home
            </Link>
          </nav>
        </aside>

        <main className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur sm:p-6">
          <div className="mb-6 space-y-1 border-b border-white/10 pb-5">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-semibold tracking-tight text-white">{title}</h1>
              <span className="rounded-full border border-[#c86a42]/30 bg-[#c86a42]/15 px-3 py-1 text-xs font-medium tracking-wide text-[#f0c9b3]">
                {role}
              </span>
            </div>
            {description ? <p className="text-sm text-white/72">{description}</p> : null}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}