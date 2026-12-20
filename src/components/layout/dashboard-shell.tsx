import Link from "next/link";
import type { ReactNode } from "react";
import { Recycle } from "lucide-react";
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
    { href: "/admin/dashboard/users", label: "Users" },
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
    <div className="min-h-screen bg-[linear-gradient(115deg,#10182e_0%,#182033_28%,#3a2a2a_52%,#7a412d_76%,#b45a2d_100%)] text-white">
      <div className="border-b border-white/10 bg-[#10182e]/70 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href={navItems[0]?.href ?? "/"} className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-full border border-white/20 bg-white/[0.04]">
              <Recycle className="size-4 text-[#e7c9ad]" />
            </span>
            <span className="text-lg font-semibold tracking-tight text-white">EcoCollect</span>
          </Link>
          <span className="rounded-full border border-[#c86a42]/30 bg-[#c86a42]/15 px-3 py-1 text-xs font-medium tracking-wide text-[#f0c9b3]">
            {role}
          </span>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[240px_1fr] lg:px-8">
        <aside className="rounded-2xl border border-white/10 bg-white/[0.05] p-3 backdrop-blur">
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
          </nav>
        </aside>

        <main className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur sm:p-6">
          <div className="mb-6 space-y-1 border-b border-white/10 pb-5">
            <h1 className="text-2xl font-semibold tracking-tight text-white">{title}</h1>
            {description ? <p className="text-sm text-white/72">{description}</p> : null}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
