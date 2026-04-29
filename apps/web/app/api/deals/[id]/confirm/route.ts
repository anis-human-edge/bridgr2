import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { getUser } from "@/lib/auth/get-user";
import { serverTrack } from "@/lib/analytics/events-server";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: dealId } = await params;
  const auth = await getUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createSupabaseServer();

  const { data: deal } = await supabase
    .from("deals")
    .select("*, brands(user_id), creators(user_id)")
    .eq("id", dealId)
    .single();

  if (!deal) {
    return NextResponse.json({ error: "Deal not found" }, { status: 404 });
  }

  if (deal.status !== "pending") {
    return NextResponse.json(
      { error: "Only pending deals can be confirmed" },
      { status: 400 }
    );
  }

  const brandUserId = (deal.brands as unknown as { user_id: string })?.user_id;
  const creatorUserId = (deal.creators as unknown as { user_id: string })?.user_id;
  const userId = auth.user.id;

  if (userId !== brandUserId && userId !== creatorUserId) {
    return NextResponse.json({ error: "Not a party to this deal" }, { status: 403 });
  }

  const now = new Date().toISOString();
  const brandConfirmed = userId === brandUserId ? true : !!deal.brand_confirmed_at;
  const creatorConfirmed = userId === creatorUserId ? true : !!deal.creator_confirmed_at;
  const bothConfirmed = brandConfirmed && creatorConfirmed;

  if (userId === brandUserId) {
    if (bothConfirmed) {
      await supabase
        .from("deals")
        .update({ brand_confirmed_at: now, status: "active", agreed_at: now })
        .eq("id", dealId);
    } else {
      await supabase
        .from("deals")
        .update({ brand_confirmed_at: now })
        .eq("id", dealId);
    }
  } else {
    if (bothConfirmed) {
      await supabase
        .from("deals")
        .update({ creator_confirmed_at: now, status: "active", agreed_at: now })
        .eq("id", dealId);
    } else {
      await supabase
        .from("deals")
        .update({ creator_confirmed_at: now })
        .eq("id", dealId);
    }
  }

  if (bothConfirmed) {
    serverTrack(userId, "deal_confirmed", {
      deal_id: dealId,
      product_id: deal.product_id,
      brand_id: deal.brand_id,
      creator_id: deal.creator_id,
      commission_rate: deal.commission_rate_pct,
    });
  }

  return NextResponse.json({
    ok: true,
    status: brandConfirmed && creatorConfirmed ? "active" : "pending",
  });
}
