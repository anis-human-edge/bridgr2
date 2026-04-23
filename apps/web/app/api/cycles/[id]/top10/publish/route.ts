import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { getUser } from "@/lib/auth/get-user";
import type { Json } from "@bridgr/types";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: cycleId } = await params;
  const auth = await getUser();

  if (!auth || auth.dbUser.role !== "manager") {
    return NextResponse.json(
      { error: "Manager access required" },
      { status: 403 }
    );
  }

  const supabase = await createSupabaseServer();

  const { data: cycle } = await supabase
    .from("cycles")
    .select("id, stage")
    .eq("id", cycleId)
    .single();

  if (!cycle) {
    return NextResponse.json({ error: "Cycle not found" }, { status: 404 });
  }

  if (cycle.stage !== "top10") {
    return NextResponse.json(
      { error: "Cycle must be in top10 stage to publish" },
      { status: 400 }
    );
  }

  const { data: existingFeatured } = await supabase
    .from("product_cycle_scores")
    .select("id")
    .eq("cycle_id", cycleId)
    .eq("top10_featured", true)
    .eq("score_locked", true)
    .limit(1);

  if (existingFeatured && existingFeatured.length > 0) {
    return NextResponse.json(
      { error: "Top 10 has already been published for this cycle" },
      { status: 409 }
    );
  }

  const { data: topProducts } = await supabase
    .from("product_cycle_scores")
    .select("id, product_id, overall_rank")
    .eq("cycle_id", cycleId)
    .order("overall_rank", { ascending: true })
    .limit(10);

  const { data: topCreators } = await supabase
    .from("creator_cycle_scores")
    .select("id, creator_id, overall_rank")
    .eq("cycle_id", cycleId)
    .order("overall_rank", { ascending: true })
    .limit(10);

  for (const score of topProducts ?? []) {
    await supabase
      .from("product_cycle_scores")
      .update({ top10_featured: true, score_locked: true })
      .eq("id", score.id);
  }

  for (const score of topCreators ?? []) {
    await supabase
      .from("creator_cycle_scores")
      .update({ top10_featured: true, score_locked: true })
      .eq("id", score.id);
  }

  await supabase
    .from("product_cycle_scores")
    .update({ score_locked: true })
    .eq("cycle_id", cycleId)
    .eq("top10_featured", false);

  await supabase
    .from("creator_cycle_scores")
    .update({ score_locked: true })
    .eq("cycle_id", cycleId)
    .eq("top10_featured", false);

  await supabase.from("manager_actions").insert({
    manager_id: auth.user.id,
    action_type: "top10_published",
    target_type: "cycle",
    target_id: cycleId,
    reason: "Top 10 published for cycle",
    metadata: {
      products: (topProducts ?? []).map((p) => p.product_id),
      creators: (topCreators ?? []).map((c) => c.creator_id),
    } as Json,
  });

  return NextResponse.json({
    ok: true,
    products: (topProducts ?? []).length,
    creators: (topCreators ?? []).length,
  });
}
