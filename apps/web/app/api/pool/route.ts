import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { getUser } from "@/lib/auth/get-user";

export async function GET(request: NextRequest) {
  const auth = await getUser();
  if (!auth || (auth.dbUser.role !== "creator" && auth.dbUser.role !== "manager")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const skinConcern = searchParams.get("skin_concern");
  const priceMin = searchParams.get("price_min");
  const priceMax = searchParams.get("price_max");
  const commissionMin = searchParams.get("commission_min");
  const certification = searchParams.get("certification");
  const subcategory = searchParams.get("subcategory");
  const newThisWeek = searchParams.get("new_this_week") === "true";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const limit = Math.min(30, Math.max(1, Number(searchParams.get("limit") ?? "12")));
  const offset = (page - 1) * limit;

  const supabase = await createSupabaseServer();

  let query = supabase
    .from("products")
    .select(
      "id, name, slug, tagline, hero_images, category, subcategory, retail_price_pence, commission_rate_pct, certifications, skin_concerns, status, visibility_level, created_at, brands(company_name)",
      { count: "exact" }
    )
    .eq("status", "approved")
    .in("visibility_level", ["public", "registered_creators"]);

  if (skinConcern) {
    query = query.contains("skin_concerns", [skinConcern]);
  }
  if (priceMin) {
    query = query.gte("retail_price_pence", Number(priceMin) * 100);
  }
  if (priceMax) {
    query = query.lte("retail_price_pence", Number(priceMax) * 100);
  }
  if (commissionMin) {
    query = query.gte("commission_rate_pct", Number(commissionMin));
  }
  if (certification) {
    query = query.contains("certifications", [certification]);
  }
  if (subcategory) {
    query = query.eq("subcategory", subcategory);
  }
  if (newThisWeek) {
    const weekAgo = new Date(
      Date.now() - 7 * 24 * 60 * 60 * 1000
    ).toISOString();
    query = query.gte("created_at", weekAgo);
  }

  query = query
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  const { data: products, count, error } = await query;

  if (error) {
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }

  const mapped = (products ?? []).map((p) => {
    const brand = p.brands as unknown as { company_name: string } | null;
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      tagline: p.tagline,
      heroImage: p.hero_images?.[0] ?? null,
      category: p.category,
      subcategory: p.subcategory,
      pricePence: p.retail_price_pence,
      commissionPct: p.commission_rate_pct,
      certifications: p.certifications,
      brandName: brand?.company_name ?? null,
      createdAt: p.created_at,
    };
  });

  return NextResponse.json({ products: mapped, total: count ?? 0, page, limit });
}
