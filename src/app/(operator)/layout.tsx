import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout";

export default function OperatorLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardShell
      role="OPERATOR"
      title="Operator Dashboard"
      description="View assignments, schedules, and collection tasks."
    >
      {children}
    </DashboardShell>
  );
}
