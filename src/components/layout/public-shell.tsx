import type { ReactNode } from "react";

interface PublicShellProps {
  children: ReactNode;
}

export function PublicShell({ children }: PublicShellProps) {
  return <>{children}</>;
}
