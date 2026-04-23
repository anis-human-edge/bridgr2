import { createSupabaseServer } from "@/lib/db/supabase-server";
import { ScoringOversight } from "@/components/admin/scoring-oversight";

export default async function ScoringPage() {
  const supabase = await createSupabaseServer();

  const { data: cycle } = await supabase
    .from("cycles")
    .select("id, name, stage")
    .neq("stage", "archived")
    .order("submission_opens_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!cycle) {
    return (
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-8 font-serif text-3xl font-bold text-manager-amber">
          Scoring Oversight
        </h1>
        <div className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-8 text-center text-text-muted">
          No active cycle
        </div>
      </div>
    );
  }

  const { data: productScores } = await supabase
    .from("product_cycle_scores")
    .select("*, products(name, category, brands(company_name))")
    .eq("cycle_id", cycle.id)
    .order("composite_score", { ascending: false });

  const { data: creatorScores } = await supabase
    .from("creator_cycle_scores")
    .select("*, creators(display_name, product_categories)")
    .eq("cycle_id", cycle.id)
    .order("composite_score", { ascending: false });

  const { data: overrides } = await supabase
    .from("score_overrides")
    .select("*, users(email)")
    .eq("cycle_id", cycle.id)
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-serif text-3xl font-bold text-manager-amber">
          Scoring Oversight
        </h1>
        <span className="text-sm text-text-muted">
          {cycle.name} ({cycle.stage})
        </span>
      </div>
      <ScoringOversight
        cycleId={cycle.id}
        locked={cycle.stage === "results" || cycle.stage === "archived"}
        productScores={(productScores ?? []).map((s) => ({
          id: s.id,
          productId: s.product_id,
          name:
            (s.products as unknown as { name: string })?.name ?? "Product",
          category:
            (s.products as unknown as { category: string })?.category ?? "",
          brandName:
            (
              s.products as unknown as {
                brands: { company_name: string } | null;
              }
            )?.brands?.company_name ?? "",
          aiScore: s.ai_score,
          engagementScore: s.engagement_score,
          compositeScore: s.composite_score,
          rank: s.overall_rank,
          locked: s.score_locked,
          featured: s.top10_featured,
        }))}
        creatorScores={(creatorScores ?? []).map((s) => ({
          id: s.id,
          creatorId: s.creator_id,
          name:
            (s.creators as unknown as { display_name: string })
              ?.display_name ?? "Creator",
          categories:
            (s.creators as unknown as { product_categories: string[] })
              ?.product_categories ?? [],
          contributionScore: s.contribution_score,
          relevanceScore: s.relevance_score,
          compositeScore: s.composite_score,
          rank: s.overall_rank,
          tier: s.tier,
          locked: s.score_locked,
          featured: s.top10_featured,
        }))}
        overrides={(overrides ?? []).map((o) => ({
          id: o.id,
          targetType: o.target_type,
          targetId: o.target_id,
          fieldName: o.field_name,
          originalScore: o.original_score,
          overrideScore: o.override_score,
          reason: o.reason,
          managerEmail:
            (o.users as unknown as { email: string })?.email ?? "",
          createdAt: o.created_at,
        }))}
      />
    </div>
  );
}
