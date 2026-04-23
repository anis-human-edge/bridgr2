import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { getUser } from "@/lib/auth/get-user";
import { z } from "zod/v4";
import type { Json } from "@bridgr/types";

const dealSchema = z.object({
  creatorId: z.string().uuid(),
  productId: z.string().uuid(),
  cycleId: z.string().uuid(),
  commissionRatePct: z.number().min(1).max(100),
  contentCommitment: z.object({
    quantity: z.number().int().min(1),
    platforms: z.array(z.string()).min(1),
    deadline: z.string(),
  }),
});

export async function POST(request: NextRequest) {
  const auth = await getUser();
  if (!auth || auth.dbUser.role !== "brand") {
    return NextResponse.json(
      { error: "Brand access required" },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = dealSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { creatorId, productId, cycleId, commissionRatePct, contentCommitment } =
    parsed.data;

  const supabase = await createSupabaseServer();

  const { data: brand } = await supabase
    .from("brands")
    .select("id")
    .eq("user_id", auth.user.id)
    .single();

  if (!brand) {
    return NextResponse.json({ error: "Brand profile not found" }, { status: 404 });
  }

  const { data: attendee } = await supabase
    .from("event_attendees")
    .select("status")
    .eq("cycle_id", cycleId)
    .eq("user_id", auth.user.id)
    .single();

  if (!attendee || attendee.status !== "checked_in") {
    return NextResponse.json(
      { error: "You must be checked in to the event to create a deal" },
      { status: 403 }
    );
  }

  const { data: deal, error: insertError } = await supabase
    .from("deals")
    .insert({
      brand_id: brand.id,
      creator_id: creatorId,
      product_id: productId,
      cycle_id: cycleId,
      commission_rate_pct: commissionRatePct,
      content_commitment: contentCommitment as Json,
      initiation_source: "event_night",
      initiated_by: auth.user.id,
      status: "pending",
    })
    .select("id")
    .single();

  if (insertError) {
    return NextResponse.json(
      { error: insertError.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, dealId: deal.id });
}
