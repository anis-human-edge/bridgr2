import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { getUser } from "@/lib/auth/get-user";
import { z } from "zod/v4";

const rateSchema = z.object({
  rating: z.number().int().min(1).max(5),
  notes: z.string().max(500).optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; cid: string }> }
) {
  const { id: dealId, cid: contentId } = await params;
  const auth = await getUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createSupabaseServer();

  const { data: deal } = await supabase
    .from("deals")
    .select("*, brands(user_id)")
    .eq("id", dealId)
    .single();

  if (!deal) {
    return NextResponse.json({ error: "Deal not found" }, { status: 404 });
  }

  const brandUserId = (deal.brands as unknown as { user_id: string })?.user_id;
  if (auth.user.id !== brandUserId) {
    return NextResponse.json(
      { error: "Only the brand can rate content" },
      { status: 403 }
    );
  }

  const { data: content } = await supabase
    .from("deal_content")
    .select("id, status")
    .eq("id", contentId)
    .eq("deal_id", dealId)
    .single();

  if (!content) {
    return NextResponse.json({ error: "Content not found" }, { status: 404 });
  }

  if (content.status !== "submitted") {
    return NextResponse.json(
      { error: "Content must be in submitted status to rate" },
      { status: 400 }
    );
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = rateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  await supabase
    .from("deal_content")
    .update({
      brand_rating: parsed.data.rating,
      brand_rating_notes: parsed.data.notes ?? null,
      status: "approved",
    })
    .eq("id", contentId);

  const { data: allContent } = await supabase
    .from("deal_content")
    .select("status")
    .eq("deal_id", dealId);

  const allApproved =
    allContent &&
    allContent.length > 0 &&
    allContent.every((c) => c.status === "approved");

  if (allApproved) {
    await supabase
      .from("deals")
      .update({ status: "completed", completed_at: new Date().toISOString() })
      .eq("id", dealId);
  }

  return NextResponse.json({
    ok: true,
    dealCompleted: allApproved,
  });
}
