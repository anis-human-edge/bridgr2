import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { getUser } from "@/lib/auth/get-user";
import { randomBytes } from "crypto";

function generateShortCode(): string {
  return randomBytes(4).toString("hex");
}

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
    .select("id, status, brands(user_id), products(buy_link)")
    .eq("id", dealId)
    .single();

  if (!deal) {
    return NextResponse.json({ error: "Deal not found" }, { status: 404 });
  }

  if (deal.status !== "active" && deal.status !== "completed") {
    return NextResponse.json(
      { error: "Deal must be active to generate affiliate link" },
      { status: 400 }
    );
  }

  const { data: existing } = await supabase
    .from("affiliate_links")
    .select("id, short_code")
    .eq("deal_id", dealId)
    .limit(1);

  if (existing && existing.length > 0) {
    return NextResponse.json({
      ok: true,
      shortCode: existing[0].short_code,
      url: `/r/${existing[0].short_code}`,
    });
  }

  const targetUrl =
    (deal.products as unknown as { buy_link: string | null })?.buy_link ?? "";

  if (!targetUrl) {
    return NextResponse.json(
      { error: "Product has no buy link configured" },
      { status: 400 }
    );
  }

  const shortCode = generateShortCode();

  const { error: insertError } = await supabase
    .from("affiliate_links")
    .insert({
      deal_id: dealId,
      short_code: shortCode,
      target_url: targetUrl,
    });

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    shortCode,
    url: `/r/${shortCode}`,
  });
}
