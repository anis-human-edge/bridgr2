import { NextRequest, NextResponse } from "next/server";
import { createSupabaseService } from "@/lib/db/supabase-service";
import { createHmac } from "crypto";
import { z } from "zod/v4";
import { serverTrack } from "@/lib/analytics/events-server";

const conversionSchema = z.object({
  deal_code: z.string(),
  revenue_gbp: z.number().positive(),
  order_id: z.string(),
});

function verifySignature(
  body: string,
  signature: string | null,
  secret: string
): boolean {
  if (!signature) return false;
  const expected = createHmac("sha256", secret).update(body).digest("hex");
  return signature === expected;
}

const PLATFORM_FEE_RATE = 0.10;

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-bridgr-signature");
  const webhookSecret = process.env.AFFILIATE_WEBHOOK_SECRET ?? "";

  if (webhookSecret && !verifySignature(rawBody, signature, webhookSecret)) {
    return NextResponse.json(
      { error: "Invalid signature" },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = conversionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { deal_code, revenue_gbp, order_id } = parsed.data;

  const supabase = createSupabaseService();

  const { data: link } = await supabase
    .from("affiliate_links")
    .select("id, deal_id, deals(commission_rate_pct)")
    .eq("short_code", deal_code)
    .single();

  if (!link) {
    return NextResponse.json(
      { error: "Unknown deal code" },
      { status: 404 }
    );
  }

  const deal = link.deals as unknown as { commission_rate_pct: number } | null;
  const commissionRate = deal?.commission_rate_pct ?? 0;
  const revenuePence = Math.round(revenue_gbp * 100);
  const commissionPence = Math.round(revenuePence * (commissionRate / 100));
  const platformFeePence = Math.round(commissionPence * PLATFORM_FEE_RATE);

  const { data: existing } = await supabase
    .from("affiliate_events")
    .select("id")
    .eq("order_id", order_id)
    .eq("type", "conversion")
    .limit(1);

  if (existing && existing.length > 0) {
    return NextResponse.json(
      { error: "Duplicate conversion" },
      { status: 409 }
    );
  }

  await supabase.from("affiliate_events").insert({
    affiliate_link_id: link.id,
    deal_id: link.deal_id,
    type: "conversion",
    order_id,
    revenue_pence: revenuePence,
    commission_pence: commissionPence,
    platform_fee_pence: platformFeePence,
  });

  serverTrack("system", "affiliate_conversion", {
    link_id: link.id,
    deal_id: link.deal_id,
    revenue_pence: revenuePence,
  });

  return NextResponse.json({
    ok: true,
    revenuePence,
    commissionPence,
    platformFeePence,
  });
}
