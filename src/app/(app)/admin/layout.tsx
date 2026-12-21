import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const ADMIN_TABS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/questions", label: "Questions" },
  { href: "/admin/tests", label: "Tests" },
  { href: "/admin/materials", label: "Materials" },
  { href: "/admin/current-affairs", label: "Current Affairs" },
  { href: "/admin/jobs", label: "Jobs" },
  { href: "/admin/import", label: "Bulk Import" },
  { href: "/admin/ai-draft", label: "AI Draft" },
  { href: "/admin/reports", label: "Reports" },
  { href: "/admin/users", label: "Users" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId, profile } = await getAuthContext();
  if (!userId) redirect("/login");
  if (profile?.role !== "admin") redirect("/dashboard");

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
          Admin Console
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ADMIN_TABS.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:border-[#1d4ed8] hover:text-[#1d4ed8]"
            >
              {tab.label}
            </Link>
          ))}
        </div>
      </div>
      {children}
    </div>
  );
}
