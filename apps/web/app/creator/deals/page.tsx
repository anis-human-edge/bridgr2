import { getUser } from "@/lib/auth/get-user";
import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { AuthNav } from "@/components/auth-nav";
import { DealList } from "@/components/deals/deal-list";

export default async function CreatorDealsPage() {
  const auth = await getUser();
  if (!auth || auth.dbUser.role !== "creator") redirect("/sign-in");

  const supabase = await createSupabaseServer();

  const { data: creator } = await supabase
    .from("creators")
    .select("id")
    .eq("user_id", auth.user.id)
    .single();

  if (!creator) redirect("/creator/dashboard");

  const { data: deals } = await supabase
    .from("deals")
    .select(
      "id, status, commission_rate_pct, created_at, agreed_at, products(name), brands(company_name), deal_content(id, title, platform, url, status, brand_rating, submitted_at)"
    )
    .eq("creator_id", creator.id)
    .order("created_at", { ascending: false });

  const formattedDeals = (deals ?? []).map((d) => ({
    id: d.id,
    status: d.status,
    commissionRatePct: d.commission_rate_pct,
    createdAt: d.created_at,
    agreedAt: d.agreed_at,
    productName:
      (d.products as unknown as { name: string })?.name ?? "Product",
    counterpartyName:
      (d.brands as unknown as { company_name: string })?.company_name ??
      "Brand",
    content: (
      (d.deal_content as unknown as Array<{
        id: string;
        title: string | null;
        platform: string;
        url: string | null;
        status: string;
        brand_rating: number | null;
        submitted_at: string | null;
      }>) ?? []
    ).map((c) => ({
      id: c.id,
      title: c.title,
      platform: c.platform,
      url: c.url,
      status: c.status,
      brandRating: c.brand_rating,
      submittedAt: c.submitted_at,
    })),
  }));

  return (
    <div className="min-h-screen bg-bg-base">
      <AuthNav email={auth.dbUser.email} role={auth.dbUser.role} />
      <main className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="mb-8 font-serif text-3xl font-bold text-creator-green">
          Your Deals
        </h1>
        <DealList deals={formattedDeals} role="creator" />
      </main>
    </div>
  );
}
