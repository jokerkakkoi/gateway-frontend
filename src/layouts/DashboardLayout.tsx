import type { ReactNode } from "react";

export function DashboardLayout({ children }: { children: ReactNode }) {
  return <main className="dashboard-shell">{children}</main>;
}
