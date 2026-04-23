import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { getUser } from "@/lib/auth/get-user";
import { inngest } from "@/lib/inngest/client";

type RouteParams = {
  params: Promise<{ brandId: string; productId: string }>;
};

export async function POST(_request: NextRequest, { params }: RouteParams) {
  const { brandId, productId } = await params;
  const auth = await getUser();

  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createSupabaseServer();

  const { data: brand } = await supabase
    .from("brands")
    .select("id, user_id")
    .eq("id", brandId)
    .single();

  if (!brand) {
    return NextResponse.json({ error: "Brand not found" }, { status: 404 });
  }

  if (brand.user_id !== auth.user.id && auth.dbUser.role !== "manager") {
    return NextResponse.json({ error: "Not authorised" }, { status: 403 });
  }

  const { data: product } = await supabase
    .from("products")
    .select("id, brand_id")
    .eq("id", productId)
    .eq("brand_id", brandId)
    .single();

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  await inngest.send({
    name: "report/generate.requested",
    data: { productId, brandId },
  });

  return NextResponse.json({
    ok: true,
    message: "Report generation started. You will be notified when ready.",
  });
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { brandId, productId } = await params;
  const auth = await getUser();

  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createSupabaseServer();

  const { data: brand } = await supabase
    .from("brands")
    .select("id, user_id")
    .eq("id", brandId)
    .single();

  if (!brand || (brand.user_id !== auth.user.id && auth.dbUser.role !== "manager")) {
    return NextResponse.json({ error: "Not authorised" }, { status: 403 });
  }

  const r2PublicUrl = process.env.R2_PUBLIC_URL;
  if (!r2PublicUrl) {
    return NextResponse.json(
      { error: "Report storage not configured" },
      { status: 503 }
    );
  }

  const prefix = `reports/${brandId}/${productId}/`;

  return NextResponse.json({
    downloadUrl: `${r2PublicUrl}/${prefix}latest.pdf`,
    printUrl: `/print/report/${productId}`,
  });
}
