import { getUser } from "@/lib/auth/get-user";
import { redirect } from "next/navigation";
import { AuthNav } from "@/components/auth-nav";

export default async function AdminPage() {
  const auth = await getUser();
  if (!auth) redirect("/sign-in");

  return (
    <div className="min-h-screen bg-bg-base">
      <AuthNav email={auth.dbUser.email} role={auth.dbUser.role} />
      <main className="mx-auto max-w-5xl px-6 py-12">
        <h1 className="font-serif text-3xl font-bold text-manager-amber">
          Manager Dashboard
        </h1>
        <p className="mt-4 text-text-secondary">
          Signed in as {auth.dbUser.email}
        </p>
        <div className="mt-8 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-8">
          <p className="text-text-secondary">
            Application queue, cycle management, and platform operations will
            appear here.
          </p>
        </div>
      </main>
    </div>
  );
}
