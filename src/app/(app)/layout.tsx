import { redirect } from "next/navigation";
import { getSetupStatus } from "@/lib/config";
import { getAuthContext } from "@/lib/supabase/server";
import { AppShell } from "@/components/AppShell";

export const dynamic = "force-dynamic";

export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const setup = getSetupStatus();
  if (!setup.configured) {
    redirect("/setup");
  }

  const { userId, profile } = await getAuthContext();
  if (!userId) {
    redirect("/login");
  }

  return <AppShell profile={profile}>{children}</AppShell>;
}
