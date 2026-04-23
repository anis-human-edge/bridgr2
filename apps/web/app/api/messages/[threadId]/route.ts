import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { getUser } from "@/lib/auth/get-user";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ threadId: string }> }
) {
  const { threadId } = await params;
  const auth = await getUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createSupabaseServer();

  const { data: thread } = await supabase
    .from("message_threads")
    .select("id, brand_id, creator_id, brands(user_id), creators(user_id)")
    .eq("id", threadId)
    .single();

  if (!thread) {
    return NextResponse.json({ error: "Thread not found" }, { status: 404 });
  }

  const brandUid = (thread.brands as unknown as { user_id: string })?.user_id;
  const creatorUid = (thread.creators as unknown as { user_id: string })?.user_id;

  if (auth.user.id !== brandUid && auth.user.id !== creatorUid && auth.dbUser.role !== "manager") {
    return NextResponse.json({ error: "Not a participant" }, { status: 403 });
  }

  const { data: messages } = await supabase
    .from("messages")
    .select("id, from_user_id, to_user_id, body, sent_at, read_at, flagged")
    .eq("thread_id", threadId)
    .order("sent_at", { ascending: true });

  await supabase
    .from("messages")
    .update({ read_at: new Date().toISOString() })
    .eq("thread_id", threadId)
    .eq("to_user_id", auth.user.id)
    .is("read_at", null);

  return NextResponse.json({ messages: messages ?? [] });
}
