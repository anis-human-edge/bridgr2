import { inngest } from "./client";
import { createSupabaseService } from "@/lib/db/supabase-service";
import type { Enums } from "@bridgr/types";

const ENGAGEMENT_WEIGHTS = {
  like: 1,
  comment: 3,
  comment_deep: 5,
  buy_intent: 5,
  promote_intent: 8,
} as const;

const COMMENT_DEPTH_THRESHOLD = 50;

function computeEngagementScore(
  reactions: Array<{
    type: string;
    comment_text: string | null;
  }>
): number {
  if (reactions.length === 0) return 0;

  let raw = 0;
  for (const r of reactions) {
    if (r.type === "comment") {
      const isDeep =
        r.comment_text && r.comment_text.length > COMMENT_DEPTH_THRESHOLD;
      raw += isDeep ? ENGAGEMENT_WEIGHTS.comment_deep : ENGAGEMENT_WEIGHTS.comment;
    } else if (r.type in ENGAGEMENT_WEIGHTS) {
      raw += ENGAGEMENT_WEIGHTS[r.type as keyof typeof ENGAGEMENT_WEIGHTS];
    }
  }

  const maxPossible = reactions.length * ENGAGEMENT_WEIGHTS.promote_intent;
  return Math.min(100, (raw / maxPossible) * 100);
}

function assignTier(
  rank: number,
  total: number
): Enums<"creator_tier"> {
  if (total === 0) return "new";
  const percentile = rank / total;
  if (percentile <= 0.2) return "recognised";
  if (percentile <= 0.7) return "active";
  return "new";
}

export const computeProductScores = inngest.createFunction(
  {
    id: "compute-product-scores",
    name: "Compute Product Scores",
    triggers: [{ event: "scoring/products.requested" }],
    retries: 2,
  },
  async ({ event }) => {
    const cycleId = event.data.cycleId as string;
    const supabase = createSupabaseService();

    const { data: products } = await supabase
      .from("products")
      .select("id, category")
      .eq("status", "approved");

    if (!products || products.length === 0) {
      return { message: "No approved products to score" };
    }

    const scored: string[] = [];

    for (const product of products) {
      const { data: audit } = await supabase
        .from("ai_audits")
        .select("overall_score")
        .eq("product_id", product.id)
        .eq("cycle_id", cycleId)
        .eq("status", "completed")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      const aiScore = audit?.overall_score ?? 0;

      const { data: reactions } = await supabase
        .from("product_reactions")
        .select("type, comment_text")
        .eq("product_id", product.id);

      const engagementScore = computeEngagementScore(reactions ?? []);
      const compositeScore = 0.4 * aiScore + 0.6 * engagementScore;

      await supabase
        .from("product_cycle_scores")
        .upsert(
          {
            product_id: product.id,
            cycle_id: cycleId,
            ai_score: Math.round(aiScore * 100) / 100,
            engagement_score: Math.round(engagementScore * 100) / 100,
            composite_score: Math.round(compositeScore * 100) / 100,
            last_computed_at: new Date().toISOString(),
          },
          { onConflict: "product_id,cycle_id" }
        );

      scored.push(product.id);
    }

    const { data: allScores } = await supabase
      .from("product_cycle_scores")
      .select("id, composite_score")
      .eq("cycle_id", cycleId)
      .order("composite_score", { ascending: false });

    if (allScores) {
      for (let i = 0; i < allScores.length; i++) {
        await supabase
          .from("product_cycle_scores")
          .update({
            overall_rank: i + 1,
            top10_eligible: i < 10,
          })
          .eq("id", allScores[i].id);
      }
    }

    return { cycleId, scored: scored.length };
  }
);

export const computeCreatorScores = inngest.createFunction(
  {
    id: "compute-creator-scores",
    name: "Compute Creator Scores",
    triggers: [{ event: "scoring/creators.requested" }],
    retries: 2,
  },
  async ({ event }) => {
    const cycleId = event.data.cycleId as string;
    const supabase = createSupabaseService();

    const { data: creators } = await supabase
      .from("creators")
      .select("id, product_categories")
      .eq("application_status", "approved");

    if (!creators || creators.length === 0) {
      return { message: "No approved creators to score" };
    }

    const scored: string[] = [];

    for (const creator of creators) {
      const { data: reactions } = await supabase
        .from("product_reactions")
        .select("type, comment_text, product_id, products(category)")
        .eq("creator_id", creator.id);

      const allReactions = reactions ?? [];
      const productsEngaged = new Set(allReactions.map((r) => r.product_id));
      const engagedCount = Math.min(productsEngaged.size, 20);

      const comments = allReactions.filter((r) => r.type === "comment");
      const avgCommentDepth =
        comments.length > 0
          ? comments.reduce(
              (sum, c) => sum + (c.comment_text?.length ?? 0),
              0
            ) / comments.length
          : 0;

      const depthScore = Math.min(100, (avgCommentDepth / 200) * 100);
      const engagementBreadth = (engagedCount / 20) * 100;
      const contributionScore = 0.5 * engagementBreadth + 0.5 * depthScore;

      const engagedCategories = new Set(
        allReactions
          .map((r) => {
            const p = r.products as unknown as { category: string } | null;
            return p?.category;
          })
          .filter(Boolean)
      );

      const creatorCategories = new Set(creator.product_categories ?? []);
      const overlap = [...engagedCategories].filter((c) =>
        creatorCategories.has(c!)
      ).length;
      const totalCategories = Math.max(
        engagedCategories.size,
        creatorCategories.size,
        1
      );
      const relevanceScore = (overlap / totalCategories) * 100;

      const compositeScore = 0.5 * contributionScore + 0.5 * relevanceScore;

      await supabase
        .from("creator_cycle_scores")
        .upsert(
          {
            creator_id: creator.id,
            cycle_id: cycleId,
            contribution_score: Math.round(contributionScore * 100) / 100,
            relevance_score: Math.round(relevanceScore * 100) / 100,
            composite_score: Math.round(compositeScore * 100) / 100,
            last_computed_at: new Date().toISOString(),
          },
          { onConflict: "creator_id,cycle_id" }
        );

      scored.push(creator.id);
    }

    const { data: allScores } = await supabase
      .from("creator_cycle_scores")
      .select("id, composite_score")
      .eq("cycle_id", cycleId)
      .order("composite_score", { ascending: false });

    if (allScores) {
      for (let i = 0; i < allScores.length; i++) {
        const tier = assignTier(i + 1, allScores.length);
        await supabase
          .from("creator_cycle_scores")
          .update({
            overall_rank: i + 1,
            tier,
          })
          .eq("id", allScores[i].id);
      }
    }

    return { cycleId, scored: scored.length };
  }
);

export const triggerDailyScoring = inngest.createFunction(
  {
    id: "trigger-daily-scoring",
    name: "Trigger Daily Scoring",
    triggers: [{ cron: "0 7 * * *" }],
  },
  async ({ step }) => {
    const supabase = createSupabaseService();

    const { data: cycle } = await supabase
      .from("cycles")
      .select("id, stage")
      .in("stage", ["feedback", "decision"])
      .order("submission_opens_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!cycle) {
      return { message: "No cycle in scoring-eligible stage" };
    }

    await step.sendEvent("trigger-product-scoring", {
      name: "scoring/products.requested",
      data: { cycleId: cycle.id },
    });

    await step.sendEvent("trigger-creator-scoring", {
      name: "scoring/creators.requested",
      data: { cycleId: cycle.id },
    });

    return { cycleId: cycle.id, stage: cycle.stage };
  }
);
