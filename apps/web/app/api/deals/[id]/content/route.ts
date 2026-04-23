import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { getUser } from "@/lib/auth/get-user";
import { z } from "zod/v4";
import type { Enums } from "@bridgr/types";

const contentSchema = z.object({
  title: z.string().min(1).max(200),
  platform: z.enum(["reel", "tiktok", "youtube", "blog", "podcast", "other"]),
  url: z.string().url(),
  deadline: z.string().optional(),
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
    .select("*, creators(user_id)")
    .eq("id", dealId)
    .single();

  if (!deal) {
    return NextResponse.json({ error: "Deal not found" }, { status: 404 });
  }

  const creatorUserId = (deal.creators as unknown as { user_id: string })?.user_id;
  if (auth.user.id !== creatorUserId) {
    return NextResponse.json(
      { error: "Only the creator can submit content" },
      { status: 403 }
    );
  }

  if (deal.status !== "active") {
    return NextResponse.json(
      { error: "Deal must be active to submit content" },
      { status: 400 }
    );
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = contentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { data: content, error: insertError } = await supabase
    .from("deal_content")
    .insert({
      deal_id: dealId,
      title: parsed.data.title,
      platform: parsed.data.platform as Enums<"content_platform">,
      url: parsed.data.url,
      deadline: parsed.data.deadline ?? null,
      status: "submitted",
      submitted_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, contentId: content.id });
}
