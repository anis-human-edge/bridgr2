import { createSupabaseServer } from "@/lib/db/supabase-server";
import { ApplicationsQueue } from "@/components/admin/applications-queue";

export default async function ApplicationsPage() {
  const supabase = await createSupabaseServer();

  const { data: brands } = await supabase
    .from("brands")
    .select("id, company_name, application_status, created_at, users(email)")
    .eq("application_status", "pending")
    .order("created_at", { ascending: true });

  const { data: creators } = await supabase
    .from("creators")
    .select("id, display_name, application_status, created_at, product_categories, users(email)")
    .eq("application_status", "pending")
    .order("created_at", { ascending: true });

  const { data: products } = await supabase
    .from("products")
    .select("id, name, category, status, created_at, brands(company_name)")
    .eq("status", "pending")
    .order("created_at", { ascending: true });

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-8 font-serif text-3xl font-bold text-manager-amber">
        Applications Queue
      </h1>
      <ApplicationsQueue
        brands={(brands ?? []).map((b) => ({
          id: b.id,
          companyName: b.company_name,
          email: (b.users as unknown as { email: string })?.email ?? "",
          createdAt: b.created_at,
        }))}
        creators={(creators ?? []).map((c) => ({
          id: c.id,
          displayName: c.display_name,
          email: (c.users as unknown as { email: string })?.email ?? "",
          categories: c.product_categories,
          createdAt: c.created_at,
        }))}
        products={(products ?? []).map((p) => ({
          id: p.id,
          name: p.name,
          category: p.category,
          brandName:
            (p.brands as unknown as { company_name: string })?.company_name ??
            "",
          createdAt: p.created_at,
        }))}
      />
    </div>
  );
}
