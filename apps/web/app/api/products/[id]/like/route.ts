import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { serverTrack } from "@/lib/analytics/events-server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: NextRequest, context: RouteContext) {
  const { id: productId } = await context.params;

  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  // Check if product exists
  const { data: product } = await supabase
    .from("products")
    .select("id")
    .eq("id", productId)
    .single();

  if (!product) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Check for existing like
  const { data: existing } = await supabase
    .from("product_reactions")
    .select("id")
    .eq("product_id", productId)
    .eq("creator_id", user.id)
    .eq("type", "like")
    .maybeSingle();

  if (existing) {
    // Unlike: remove the reaction
    await supabase
      .from("product_reactions")
      .delete()
      .eq("id", existing.id);

    return NextResponse.json({ liked: false });
  }

  // Like: insert new reaction
  const { error } = await supabase.from("product_reactions").insert({
    product_id: productId,
    creator_id: user.id,
    type: "like",
    identity_opt_in: false,
  });

  if (error) {
    return NextResponse.json(
      { error: "Could not record reaction. Please try again." },
      { status: 500 }
    );
  }

  serverTrack(user.id, "product_liked", {
    product_id: productId,
    is_first_time: !existing,
    creator_id: user.id,
  });

  return NextResponse.json({ liked: true });
}
