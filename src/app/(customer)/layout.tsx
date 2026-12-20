import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout";

export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardShell
      role="CUSTOMER"
      title="Customer Dashboard"
      description="Manage your waste collection requests, payments, and notifications."
    >
      {children}
    </DashboardShell>
  );
}
