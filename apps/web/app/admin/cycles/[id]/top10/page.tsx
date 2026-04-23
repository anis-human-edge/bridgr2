import { getUser } from "@/lib/auth/get-user";
import { redirect, notFound } from "next/navigation";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { AuthNav } from "@/components/auth-nav";
import { Top10Builder } from "@/components/top10-builder/top10-builder";

export default async function AdminTop10Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: cycleId } = await params;
  const auth = await getUser();
  if (!auth || auth.dbUser.role !== "manager") redirect("/sign-in");

  const supabase = await createSupabaseServer();

  const { data: cycle } = await supabase
    .from("cycles")
    .select("id, name, stage")
    .eq("id", cycleId)
    .single();

  if (!cycle) notFound();

  const { data: productScores } = await supabase
    .from("product_cycle_scores")
    .select("*, products(name, category, retail_price_pence, brands(company_name))")
    .eq("cycle_id", cycleId)
    .order("overall_rank", { ascending: true })
    .limit(20);

  const { data: creatorScores } = await supabase
    .from("creator_cycle_scores")
    .select("*, creators(display_name, product_categories)")
    .eq("cycle_id", cycleId)
    .order("overall_rank", { ascending: true })
    .limit(20);

  const isPublished =
    (productScores ?? []).some((s) => s.top10_featured && s.score_locked);

  return (
    <div className="min-h-screen bg-bg-base">
      <AuthNav email={auth.dbUser.email} role={auth.dbUser.role} />
      <main className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-8">
          <h1 className="font-serif text-3xl font-bold text-manager-amber">
            Top 10 Builder
          </h1>
          <p className="mt-2 text-text-secondary">
            {cycle.name} &middot; Stage: {cycle.stage}
          </p>
        </div>
        <Top10Builder
          cycleId={cycleId}
          cycleStage={cycle.stage}
          productScores={productScores ?? []}
          creatorScores={creatorScores ?? []}
          isPublished={isPublished}
        />
      </main>
    </div>
  );
}
