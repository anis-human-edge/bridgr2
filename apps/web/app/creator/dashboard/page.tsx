import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth/get-user";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { AuthNav } from "@/components/auth-nav";
import { CreatorDashboard } from "@/components/creator-dashboard/creator-dashboard";

export const metadata = {
  title: "Creator Dashboard | Bridgr",
};

export default async function CreatorDashboardPage() {
  const auth = await getUser();
  if (!auth) redirect("/sign-in");
  if (auth.dbUser.role !== "creator" && auth.dbUser.role !== "manager") {
    redirect("/");
  }

  const supabase = await createSupabaseServer();

  const { data: creator } = await supabase
    .from("creators")
    .select("id, display_name, product_categories, content_approaches")
    .eq("user_id", auth.user.id)
    .single();

  if (!creator) redirect("/onboarding");

  const [
    { data: deals },
    { count: commentCount },
    { count: likeCount },
    { count: productCount },
    { data: recentReactions },
    { data: currentCycle },
  ] = await Promise.all([
    supabase
      .from("deals")
      .select("id, status, commission_rate_pct, created_at, products(name), brands(company_name)")
      .eq("creator_id", creator.id)
      .in("status", ["pending", "active"])
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("product_reactions")
      .select("id", { count: "exact", head: true })
      .eq("creator_id", creator.id)
      .eq("type", "comment"),
    supabase
      .from("product_reactions")
      .select("id", { count: "exact", head: true })
      .eq("creator_id", creator.id)
      .eq("type", "like"),
    supabase
      .from("product_reactions")
      .select("product_id", { count: "exact", head: true })
      .eq("creator_id", creator.id),
    supabase
      .from("product_reactions")
      .select("id, type, comment_text, created_at, product_id, products(name)")
      .eq("creator_id", creator.id)
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("cycles")
      .select("id, name, stage, event_date, cycle_closes_at")
      .gte("cycle_closes_at", new Date().toISOString())
      .order("submission_opens_at", { ascending: true })
      .limit(1)
      .maybeSingle(),
  ]);

  const dealList = (deals ?? []).map((d) => {
    const product = d.products as unknown as { name: string } | null;
    const brand = d.brands as unknown as { company_name: string } | null;
    return {
      id: d.id,
      status: d.status,
      commissionPct: d.commission_rate_pct,
      createdAt: d.created_at,
      productName: product?.name ?? "Unknown product",
      brandName: brand?.company_name ?? "Unknown brand",
    };
  });

  const activity = (recentReactions ?? []).map((r) => {
    const product = r.products as unknown as { name: string } | null;
    return {
      id: r.id,
      type: r.type,
      commentText: r.comment_text,
      createdAt: r.created_at,
      productName: product?.name ?? "Unknown product",
    };
  });

  const tier = computeTier(commentCount ?? 0, likeCount ?? 0, productCount ?? 0);

  return (
    <div className="min-h-screen bg-bg-base">
      <AuthNav email={auth.dbUser.email} role={auth.dbUser.role} />
      <CreatorDashboard
        displayName={creator.display_name}
        tier={tier}
        stats={{
          comments: commentCount ?? 0,
          likes: likeCount ?? 0,
          productsEngaged: productCount ?? 0,
        }}
        deals={dealList}
        activity={activity}
        cycle={currentCycle}
        categories={creator.product_categories}
        approaches={creator.content_approaches}
      />
    </div>
  );
}

function computeTier(
  comments: number,
  likes: number,
  products: number
): "Recognised" | "Active" | "New" {
  const activity = comments * 3 + likes + products * 2;
  if (activity >= 30) return "Recognised";
  if (activity >= 10) return "Active";
  return "New";
}
