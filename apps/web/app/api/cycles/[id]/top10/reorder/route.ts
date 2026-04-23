import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { getUser } from "@/lib/auth/get-user";
import { z } from "zod/v4";

const reorderSchema = z.object({
  type: z.enum(["product", "creator"]),
  items: z.array(
    z.object({
      id: z.string().uuid(),
      newRank: z.number().int().min(1).max(10),
      computedRank: z.number().int().min(1),
    })
  ),
});

const MAX_REORDER_DISTANCE = 2;

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: cycleId } = await params;
  const auth = await getUser();

  if (!auth || auth.dbUser.role !== "manager") {
    return NextResponse.json(
      { error: "Manager access required" },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = reorderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { type, items } = parsed.data;

  for (const item of items) {
    const distance = Math.abs(item.newRank - item.computedRank);
    if (distance > MAX_REORDER_DISTANCE) {
      return NextResponse.json(
        {
          error: `Cannot move item more than ${MAX_REORDER_DISTANCE} positions from computed rank. Item ${item.id} moved ${distance} positions.`,
        },
        { status: 400 }
      );
    }
  }

  const supabase = await createSupabaseServer();

  for (const item of items) {
    if (type === "product") {
      await supabase
        .from("product_cycle_scores")
        .update({ overall_rank: item.newRank })
        .eq("id", item.id)
        .eq("cycle_id", cycleId);
    } else {
      await supabase
        .from("creator_cycle_scores")
        .update({ overall_rank: item.newRank })
        .eq("id", item.id)
        .eq("cycle_id", cycleId);
    }
  }

  return NextResponse.json({ ok: true, type, reordered: items.length });
}
