import { NextRequest, NextResponse } from "next/server";
import type { Json } from "@bridgr/types";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { getUser } from "@/lib/auth/get-user";
import { inngest } from "@/lib/inngest/client";

const STAGE_ORDER = [
  "submission",
  "audit",
  "feedback",
  "decision",
  "top10",
  "event",
  "results",
  "archived",
] as const;

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await getUser();

  if (!auth || auth.dbUser.role !== "manager") {
    return NextResponse.json({ error: "Manager access required" }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const reason = typeof body.reason === "string" ? body.reason : "";

  if (reason.length < 50) {
    return NextResponse.json(
      { error: "Reason must be at least 50 characters" },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServer();

  const { data: cycle } = await supabase
    .from("cycles")
    .select("id, stage")
    .eq("id", id)
    .single();

  if (!cycle) {
    return NextResponse.json({ error: "Cycle not found" }, { status: 404 });
  }

  const currentIdx = STAGE_ORDER.indexOf(
    cycle.stage as (typeof STAGE_ORDER)[number]
  );
  if (currentIdx === -1 || currentIdx >= STAGE_ORDER.length - 1) {
    return NextResponse.json(
      { error: "Cannot advance past the final stage" },
      { status: 400 }
    );
  }

  const nextStage = STAGE_ORDER[currentIdx + 1];

  const { error: updateError } = await supabase
    .from("cycles")
    .update({ stage: nextStage })
    .eq("id", id);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  await inngest.send({
    name: "cycle/stage.changed",
    data: { cycleId: id, stage: nextStage },
  });

  await supabase.from("manager_actions").insert({
    manager_id: auth.user.id,
    action_type: "cycle_advanced",
    target_type: "cycle",
    target_id: id,
    reason,
    metadata: { from: cycle.stage, to: nextStage } as Json,
  });

  return NextResponse.json({
    ok: true,
    from: cycle.stage,
    to: nextStage,
  });
}
