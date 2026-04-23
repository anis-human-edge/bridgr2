import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth/get-user";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { AuthNav } from "@/components/auth-nav";
import { BrandDashboard } from "@/components/brand-dashboard/brand-dashboard";

export const metadata = {
  title: "Brand Dashboard | Bridgr",
};

export default async function BrandDashboardPage() {
  const auth = await getUser();
  if (!auth) redirect("/sign-in");
  if (auth.dbUser.role !== "brand" && auth.dbUser.role !== "manager") {
    redirect("/");
  }

  const supabase = await createSupabaseServer();

  const { data: brand } = await supabase
    .from("brands")
    .select("id, company_name, logo_url")
    .eq("user_id", auth.user.id)
    .single();

  if (!brand) redirect("/onboarding");

  const { data: products } = await supabase
    .from("products")
    .select("id, name, slug, status, hero_images, category, retail_price_pence, created_at, updated_at")
    .eq("brand_id", brand.id)
    .order("created_at", { ascending: false });

  const productIds = (products ?? []).map((p) => p.id);

  const reactionCounts = await fetchReactionCounts(supabase, productIds);

  const { data: recentReactions } = productIds.length
    ? await supabase
        .from("product_reactions")
        .select("id, type, comment_text, created_at, identity_opt_in, product_id, creator_id, creators(display_name, product_categories, visibility_level)")
        .in("product_id", productIds)
        .order("created_at", { ascending: false })
        .limit(50)
    : { data: [] };

  const { data: currentCycle } = await supabase
    .from("cycles")
    .select("id, name, stage, event_date, submission_opens_at, cycle_closes_at, feedback_closes_at")
    .gte("cycle_closes_at", new Date().toISOString())
    .order("submission_opens_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  const productMap = new Map(
    (products ?? []).map((p) => [p.id, p.name])
  );

  const feed = (recentReactions ?? []).map((r) => {
    const creator = r.creators as unknown as {
      display_name: string;
      product_categories: string[];
      visibility_level: string;
    } | null;

    const showName =
      r.identity_opt_in &&
      creator &&
      creator.visibility_level !== "private";

    return {
      id: r.id,
      type: r.type,
      commentText: r.comment_text,
      createdAt: r.created_at,
      productName: productMap.get(r.product_id) ?? "Unknown product",
      productId: r.product_id,
      creatorName: showName ? creator!.display_name : null,
      creatorCategories: creator?.product_categories ?? [],
      creatorId: showName ? r.creator_id : null,
    };
  });

  return (
    <div className="min-h-screen bg-bg-base">
      <AuthNav email={auth.dbUser.email} role={auth.dbUser.role} />
      <BrandDashboard
        brandName={brand.company_name}
        products={(products ?? []).map((p) => ({
          ...p,
          reactionCounts: reactionCounts.get(p.id) ?? {
            likes: 0,
            comments: 0,
            buyIntents: 0,
            promoteIntents: 0,
          },
        }))}
        feed={feed}
        cycle={currentCycle}
      />
    </div>
  );
}

async function fetchReactionCounts(
  supabase: Awaited<ReturnType<typeof createSupabaseServer>>,
  productIds: string[]
) {
  const counts = new Map<
    string,
    { likes: number; comments: number; buyIntents: number; promoteIntents: number }
  >();

  if (productIds.length === 0) return counts;

  const types = ["like", "comment", "buy_intent", "promote_intent"] as const;

  const results = await Promise.all(
    types.map((type) =>
      supabase
        .from("product_reactions")
        .select("product_id", { count: "exact", head: false })
        .in("product_id", productIds)
        .eq("type", type)
    )
  );

  for (const pid of productIds) {
    counts.set(pid, { likes: 0, comments: 0, buyIntents: 0, promoteIntents: 0 });
  }

  const keyMap = {
    like: "likes",
    comment: "comments",
    buy_intent: "buyIntents",
    promote_intent: "promoteIntents",
  } as const;

  for (let i = 0; i < types.length; i++) {
    const rows = results[i].data ?? [];
    for (const row of rows) {
      const entry = counts.get(row.product_id);
      if (entry) {
        entry[keyMap[types[i]]]++;
      }
    }
  }

  return counts;
}
