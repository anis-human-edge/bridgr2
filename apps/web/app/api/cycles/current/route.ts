import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";

export async function GET() {
  const supabase = await createSupabaseServer();

  const { data: cycle } = await supabase
    .from("cycles")
    .select("id, name, stage, event_date, submission_opens_at, cycle_closes_at, feedback_closes_at")
    .gte("cycle_closes_at", new Date().toISOString())
    .order("submission_opens_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!cycle) {
    return NextResponse.json({ cycle: null });
  }

  const now = new Date();
  const closeDate = new Date(cycle.cycle_closes_at);
  const daysRemaining = Math.max(
    0,
    Math.ceil((closeDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  );

  return NextResponse.json({
    cycle: {
      ...cycle,
      daysRemaining,
    },
  });
}
