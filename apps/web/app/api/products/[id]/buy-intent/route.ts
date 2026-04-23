import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";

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

  const { error } = await supabase.from("product_reactions").insert({
    product_id: productId,
    creator_id: user.id,
    type: "buy_intent",
    identity_opt_in: false,
  });

  if (error) {
    return NextResponse.json(
      { error: "Could not record buy intent. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({ recorded: true }, { status: 201 });
}
