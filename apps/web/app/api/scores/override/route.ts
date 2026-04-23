import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { getUser } from "@/lib/auth/get-user";
import { z } from "zod/v4";

const overrideSchema = z.object({
  cycleId: z.string().uuid(),
  targetType: z.enum(["product", "creator"]),
  targetId: z.string().uuid(),
  fieldName: z.string(),
  overrideScore: z.number().min(0).max(100),
  reason: z.string().min(50, "Reason must be at least 50 characters"),
});

async function fetchProductScore(
  supabase: Awaited<ReturnType<typeof createSupabaseServer>>,
  targetId: string,
  cycleId: string
) {
  return supabase
    .from("product_cycle_scores")
    .select("*")
    .eq("product_id", targetId)
    .eq("cycle_id", cycleId)
    .single();
}

async function fetchCreatorScore(
  supabase: Awaited<ReturnType<typeof createSupabaseServer>>,
  targetId: string,
  cycleId: string
) {
  return supabase
    .from("creator_cycle_scores")
    .select("*")
    .eq("creator_id", targetId)
    .eq("cycle_id", cycleId)
    .single();
}

export async function POST(request: NextRequest) {
  const auth = await getUser();

  if (!auth || auth.dbUser.role !== "manager") {
    return NextResponse.json(
      { error: "Manager access required" },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = overrideSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { cycleId, targetType, targetId, fieldName, overrideScore, reason } =
    parsed.data;

  const supabase = await createSupabaseServer();

  const { data: scoreRow } =
    targetType === "product"
      ? await fetchProductScore(supabase, targetId, cycleId)
      : await fetchCreatorScore(supabase, targetId, cycleId);

  if (!scoreRow) {
    return NextResponse.json(
      { error: "Score record not found for this cycle" },
      { status: 404 }
    );
  }

  if (scoreRow.score_locked) {
    return NextResponse.json(
      { error: "Scores are locked after Top 10 publication. Override is blocked." },
      { status: 409 }
    );
  }

  const originalScore =
    (scoreRow as Record<string, unknown>)[fieldName] as number | null;

  await supabase.from("score_overrides").insert({
    cycle_id: cycleId,
    target_type: targetType,
    target_id: targetId,
    field_name: fieldName,
    original_score: originalScore ?? null,
    override_score: overrideScore,
    reason,
    manager_id: auth.user.id,
  });

  const now = new Date().toISOString();

  if (targetType === "product") {
    const productUpdate: Record<string, unknown> = { last_computed_at: now };
    if (fieldName === "ai_score") productUpdate.ai_score = overrideScore;
    else if (fieldName === "engagement_score") productUpdate.engagement_score = overrideScore;
    else if (fieldName === "composite_score") productUpdate.composite_score = overrideScore;

    await supabase
      .from("product_cycle_scores")
      .update(productUpdate as { last_computed_at: string; ai_score?: number; engagement_score?: number; composite_score?: number })
      .eq("product_id", targetId)
      .eq("cycle_id", cycleId);
  } else {
    const creatorUpdate: Record<string, unknown> = { last_computed_at: now };
    if (fieldName === "contribution_score") creatorUpdate.contribution_score = overrideScore;
    else if (fieldName === "relevance_score") creatorUpdate.relevance_score = overrideScore;
    else if (fieldName === "composite_score") creatorUpdate.composite_score = overrideScore;

    await supabase
      .from("creator_cycle_scores")
      .update(creatorUpdate as { last_computed_at: string; contribution_score?: number; relevance_score?: number; composite_score?: number })
      .eq("creator_id", targetId)
      .eq("cycle_id", cycleId);
  }

  return NextResponse.json({
    ok: true,
    targetType,
    targetId,
    fieldName,
    originalScore,
    overrideScore,
  });
}
