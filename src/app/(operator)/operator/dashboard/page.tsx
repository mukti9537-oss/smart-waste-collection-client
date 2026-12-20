import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function OperatorDashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const role = (session.user as { role?: string }).role ?? "CUSTOMER";
  if (role !== "OPERATOR") redirect("/access-denied");

  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">Welcome, {session.user.name}.</p>
      <p className="text-sm text-muted-foreground">Operator dashboard content will be implemented here.</p>
    </div>
  );
}
