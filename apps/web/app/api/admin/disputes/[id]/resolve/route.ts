import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { getUser } from "@/lib/auth/get-user";
import { z } from "zod/v4";
import type { Enums } from "@bridgr/types";

const resolveSchema = z.object({
  resolution: z.enum([
    "side_brand",
    "side_creator",
    "split",
    "adjust_commission",
    "void_deal",
    "confirm_terms",
    "no_action",
  ]),
  notes: z.string().min(10, "Resolution notes must be at least 10 characters"),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: disputeId } = await params;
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

  const parsed = resolveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServer();

  const { data: dispute } = await supabase
    .from("disputes")
    .select("id, deal_id, status")
    .eq("id", disputeId)
    .single();

  if (!dispute) {
    return NextResponse.json({ error: "Dispute not found" }, { status: 404 });
  }

  if (dispute.status === "resolved" || dispute.status === "closed") {
    return NextResponse.json(
      { error: "Dispute already resolved" },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();

  await supabase
    .from("disputes")
    .update({
      status: "resolved",
      resolution: parsed.data.resolution as Enums<"dispute_resolution">,
      resolution_notes: parsed.data.notes,
      resolved_by: auth.user.id,
      resolved_at: now,
    })
    .eq("id", disputeId);

  const newDealStatus =
    parsed.data.resolution === "void_deal" ? "voided" : "active";

  await supabase
    .from("deals")
    .update({ status: newDealStatus })
    .eq("id", dispute.deal_id);

  await supabase.from("manager_actions").insert({
    manager_id: auth.user.id,
    action_type: "dispute_resolved",
    target_type: "dispute",
    target_id: disputeId,
    reason: parsed.data.notes,
  });

  return NextResponse.json({
    ok: true,
    resolution: parsed.data.resolution,
    dealStatus: newDealStatus,
  });
}
