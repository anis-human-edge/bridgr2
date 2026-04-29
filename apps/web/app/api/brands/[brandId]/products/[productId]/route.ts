import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ brandId: string; productId: string }> }
) {
  const { brandId, productId } = await params;
  const supabase = await createSupabaseServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { data: brand } = await supabase
    .from("brands")
    .select("id, user_id")
    .eq("id", brandId)
    .single();

  if (!brand || brand.user_id !== user.id) {
    return NextResponse.json({ error: "Not authorised" }, { status: 403 });
  }

  const body = await request.json();

  const { error } = await supabase
    .from("products")
    .update(body)
    .eq("id", productId)
    .eq("brand_id", brandId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
