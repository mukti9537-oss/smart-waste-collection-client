import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardShell
      role="ADMIN"
      title="Admin Dashboard"
      description="Manage users, requests, categories, areas, and platform operations."
    >
      {children}
    </DashboardShell>
  );
}
