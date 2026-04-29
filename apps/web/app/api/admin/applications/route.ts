import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { getUser } from "@/lib/auth/get-user";
import { z } from "zod/v4";
import type { Json } from "@bridgr/types";
import { serverTrack } from "@/lib/analytics/events-server";

const actionSchema = z.object({
  targetType: z.enum(["brand", "creator", "product"]),
  targetId: z.string().uuid(),
  action: z.enum(["approve", "reject"]),
  reason: z.string().optional(),
  reasonCode: z.string().optional(),
});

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

  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { targetType, targetId, action, reason, reasonCode } = parsed.data;

  if (action === "reject" && !reason) {
    return NextResponse.json(
      { error: "Rejection requires a reason" },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServer();
  const now = new Date().toISOString();

  if (targetType === "brand") {
    await supabase
      .from("brands")
      .update({
        application_status: action === "approve" ? "approved" : "rejected",
        application_rejection_reason: action === "reject" ? reason : null,
        reviewed_at: now,
        reviewed_by: auth.user.id,
      })
      .eq("id", targetId);
  } else if (targetType === "creator") {
    await supabase
      .from("creators")
      .update({
        application_status: action === "approve" ? "approved" : "rejected",
        application_rejection_reason: action === "reject" ? reason : null,
        reviewed_at: now,
        reviewed_by: auth.user.id,
      })
      .eq("id", targetId);
  } else {
    await supabase
      .from("products")
      .update({
        status: action === "approve" ? "approved" : "removed",
        rejection_reason: action === "reject" ? reason : null,
        reviewed_at: now,
        reviewed_by: auth.user.id,
      })
      .eq("id", targetId);
  }

  const actionType =
    targetType === "product"
      ? action === "approve"
        ? "product_approved"
        : "product_rejected"
      : action === "approve"
        ? "application_approved"
        : "application_rejected";

  await supabase.from("manager_actions").insert({
    manager_id: auth.user.id,
    action_type: actionType,
    target_type: targetType,
    target_id: targetId,
    reason: reason ?? `${action}d`,
    metadata: { reasonCode: reasonCode ?? null } as Json,
  });

  if (targetType === "product" && action === "approve") {
    serverTrack(auth.user.id, "product_published", {
      product_id: targetId,
    });
  }

  return NextResponse.json({ ok: true, action, targetType, targetId });
}
