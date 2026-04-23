import { getUser } from "@/lib/auth/get-user";
import { redirect } from "next/navigation";
import { AuthNav } from "@/components/auth-nav";
import Link from "next/link";

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/applications", label: "Applications" },
  { href: "/admin/scoring", label: "Scoring" },
  { href: "/admin/disputes", label: "Disputes" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await getUser();
  if (!auth || auth.dbUser.role !== "manager") redirect("/not-found");

  return (
    <div className="min-h-screen bg-bg-base">
      <AuthNav email={auth.dbUser.email} role={auth.dbUser.role} />
      <div className="flex">
        <aside className="hidden w-56 flex-shrink-0 border-r border-[var(--form-border-color)] bg-bg-panel lg:block">
          <nav className="px-4 py-6">
            <p className="mb-4 text-xs font-medium uppercase tracking-wider text-manager-amber">
              Manager
            </p>
            <ul className="space-y-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="block rounded-[var(--form-radius)] px-3 py-2 text-sm text-text-secondary transition-colors hover:bg-bg-card hover:text-manager-amber"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        <main className="flex-1 px-6 py-8">{children}</main>
      </div>
    </div>
  );
}
