import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { getUser } from "@/lib/auth/get-user";
import { z } from "zod/v4";

const disputeSchema = z.object({
  reasonCode: z.string().min(1),
  description: z.string().min(20, "Description must be at least 20 characters"),
  evidenceUrls: z.array(z.string().url()).optional(),
});

export async function POST(
  request: NextRequest,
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

  const brandUserId = (deal.brands as unknown as { user_id: string })?.user_id;
  const creatorUserId = (deal.creators as unknown as { user_id: string })?.user_id;

  if (auth.user.id !== brandUserId && auth.user.id !== creatorUserId) {
    return NextResponse.json(
      { error: "Not a party to this deal" },
      { status: 403 }
    );
  }

  if (deal.status === "disputed") {
    return NextResponse.json(
      { error: "A dispute is already open for this deal" },
      { status: 409 }
    );
  }

  if (deal.status !== "active" && deal.status !== "pending") {
    return NextResponse.json(
      { error: "Cannot dispute a deal in this state" },
      { status: 400 }
    );
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = disputeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { data: dispute, error: insertError } = await supabase
    .from("disputes")
    .insert({
      deal_id: dealId,
      raised_by: auth.user.id,
      reason_code: parsed.data.reasonCode,
      description: parsed.data.description,
      evidence_urls: parsed.data.evidenceUrls ?? [],
      status: "open",
    })
    .select("id")
    .single();

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  await supabase
    .from("deals")
    .update({ status: "disputed" })
    .eq("id", dealId);

  return NextResponse.json({ ok: true, disputeId: dispute.id });
}
