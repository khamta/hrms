import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getActiveOrganization, getAllActiveOrganizations } from "@/lib/org";
import { AppShell } from "@/components/layout/app-shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const [activeOrg, organizations] = await Promise.all([
    getActiveOrganization(session.user.organizationId),
    getAllActiveOrganizations(),
  ]);

  return (
    <AppShell
      user={session.user}
      activeOrg={activeOrg}
      organizations={organizations}
    >
      {children}
    </AppShell>
  );
}
