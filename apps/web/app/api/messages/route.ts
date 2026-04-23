import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { getUser } from "@/lib/auth/get-user";
import { z } from "zod/v4";

const sendSchema = z.object({
  threadId: z.string().uuid().optional(),
  toUserId: z.string().uuid(),
  body: z.string().min(1).max(2000),
  dealId: z.string().uuid().optional(),
  matchId: z.string().uuid().optional(),
});

async function checkMessagingGate(
  supabase: Awaited<ReturnType<typeof createSupabaseServer>>,
  fromUserId: string,
  toUserId: string
): Promise<{ allowed: boolean; source: string; dealId?: string; matchId?: string }> {
  const { data: deals } = await supabase
    .from("deals")
    .select("id, brands(user_id), creators(user_id)")
    .or(`status.eq.active,status.eq.completed,status.eq.pending`);

  for (const deal of deals ?? []) {
    const brandUid = (deal.brands as unknown as { user_id: string })?.user_id;
    const creatorUid = (deal.creators as unknown as { user_id: string })?.user_id;
    const parties = [brandUid, creatorUid];
    if (parties.includes(fromUserId) && parties.includes(toUserId)) {
      return { allowed: true, source: "deal", dealId: deal.id };
    }
  }

  const { data: matches } = await supabase
    .from("event_matches")
    .select("id, brands(user_id), creators(user_id)")
    .eq("status", "confirmed");

  for (const match of matches ?? []) {
    const brandUid = (match.brands as unknown as { user_id: string })?.user_id;
    const creatorUid = (match.creators as unknown as { user_id: string })?.user_id;
    const parties = [brandUid, creatorUid];
    if (parties.includes(fromUserId) && parties.includes(toUserId)) {
      return { allowed: true, source: "match", matchId: match.id };
    }
  }

  const thirtyDaysAgo = new Date(
    Date.now() - 30 * 24 * 60 * 60 * 1000
  ).toISOString();

  const { data: promoteSignals } = await supabase
    .from("product_reactions")
    .select("id, creators(user_id), products(brands(user_id))")
    .eq("type", "promote_intent")
    .gte("created_at", thirtyDaysAgo);

  for (const signal of promoteSignals ?? []) {
    const creatorUid = (signal.creators as unknown as { user_id: string })?.user_id;
    const brandUid = (
      signal.products as unknown as { brands: { user_id: string } | null }
    )?.brands?.user_id;
    const parties = [brandUid, creatorUid];
    if (parties.includes(fromUserId) && parties.includes(toUserId)) {
      return { allowed: true, source: "promote_intent" };
    }
  }

  return { allowed: false, source: "none" };
}

export async function POST(request: NextRequest) {
  const auth = await getUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = sendSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServer();
  const fromUserId = auth.user.id;
  const { toUserId, body: messageBody } = parsed.data;

  const gate = await checkMessagingGate(supabase, fromUserId, toUserId);
  if (!gate.allowed) {
    return NextResponse.json(
      { error: "Messaging not available. A deal, match, or recent interest signal is required." },
      { status: 403 }
    );
  }

  let threadId = parsed.data.threadId;

  if (!threadId) {
    const { data: existingThread } = await supabase
      .from("message_threads")
      .select("id")
      .or(
        `and(brand_id.eq.${fromUserId},creator_id.eq.${toUserId}),and(brand_id.eq.${toUserId},creator_id.eq.${fromUserId})`
      )
      .limit(1)
      .maybeSingle();

    if (existingThread) {
      threadId = existingThread.id;
    } else {
      const { data: fromUser } = await supabase
        .from("users")
        .select("role")
        .eq("id", fromUserId)
        .single();

      const brandId = fromUser?.role === "brand" ? fromUserId : toUserId;
      const creatorId = fromUser?.role === "brand" ? toUserId : fromUserId;

      const brandEntity = await supabase
        .from("brands")
        .select("id")
        .eq("user_id", brandId)
        .single();

      const creatorEntity = await supabase
        .from("creators")
        .select("id")
        .eq("user_id", creatorId)
        .single();

      if (!brandEntity.data || !creatorEntity.data) {
        return NextResponse.json(
          { error: "Could not resolve brand and creator entities" },
          { status: 400 }
        );
      }

      const { data: newThread, error: threadError } = await supabase
        .from("message_threads")
        .insert({
          brand_id: brandEntity.data.id,
          creator_id: creatorEntity.data.id,
          deal_id: gate.dealId ?? null,
          match_id: gate.matchId ?? null,
          unlock_source: gate.source,
        })
        .select("id")
        .single();

      if (threadError || !newThread) {
        return NextResponse.json(
          { error: "Failed to create thread" },
          { status: 500 }
        );
      }
      threadId = newThread.id;
    }
  }

  const { data: message, error: msgError } = await supabase
    .from("messages")
    .insert({
      thread_id: threadId,
      from_user_id: fromUserId,
      to_user_id: toUserId,
      body: messageBody,
    })
    .select("id")
    .single();

  if (msgError) {
    return NextResponse.json({ error: msgError.message }, { status: 500 });
  }

  await supabase
    .from("message_threads")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", threadId);

  return NextResponse.json({
    ok: true,
    messageId: message.id,
    threadId,
  });
}

export async function GET() {
  const auth = await getUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createSupabaseServer();
  const userId = auth.user.id;

  const { data: userEntity } = await supabase
    .from("users")
    .select("role")
    .eq("id", userId)
    .single();

  let entityId: string | null = null;
  const role = userEntity?.role;

  if (role === "brand") {
    const { data: brand } = await supabase
      .from("brands")
      .select("id")
      .eq("user_id", userId)
      .single();
    entityId = brand?.id ?? null;
  } else if (role === "creator") {
    const { data: creator } = await supabase
      .from("creators")
      .select("id")
      .eq("user_id", userId)
      .single();
    entityId = creator?.id ?? null;
  }

  if (!entityId) {
    return NextResponse.json({ threads: [] });
  }

  const idField = role === "brand" ? "brand_id" : "creator_id";

  const { data: threads } = await supabase
    .from("message_threads")
    .select(
      "id, brand_id, creator_id, deal_id, unlock_source, updated_at, brands(company_name), creators(display_name)"
    )
    .eq(idField, entityId)
    .order("updated_at", { ascending: false });

  return NextResponse.json({ threads: threads ?? [] });
}
