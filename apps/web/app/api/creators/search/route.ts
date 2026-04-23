import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { getUser } from "@/lib/auth/get-user";

export async function GET(request: NextRequest) {
  const auth = await getUser();
  if (!auth || (auth.dbUser.role !== "brand" && auth.dbUser.role !== "manager")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const category = searchParams.get("category");
  const location = searchParams.get("location");
  const contentFormat = searchParams.get("content_format");
  const creatorRole = searchParams.get("creator_role");
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const limit = Math.min(30, Math.max(1, Number(searchParams.get("limit") ?? "12")));
  const offset = (page - 1) * limit;

  const supabase = await createSupabaseServer();

  let query = supabase
    .from("creators")
    .select("id, display_name, avatar_url, bio, product_categories, sub_niches, content_approaches, content_format, creator_role, audience_profile, location, visibility_level, monthly_availability_hours", { count: "exact" })
    .eq("application_status", "approved")
    .neq("visibility_level", "private");

  if (category) {
    query = query.contains("product_categories", [category]);
  }
  if (location) {
    query = query.ilike("location", `%${location}%`);
  }
  if (contentFormat) {
    query = query.eq("content_format", contentFormat);
  }
  if (creatorRole) {
    query = query.eq("creator_role", creatorRole);
  }

  query = query.order("created_at", { ascending: false }).range(offset, offset + limit - 1);

  const { data: creators, count, error } = await query;

  if (error) {
    return NextResponse.json({ error: "Failed to fetch creators" }, { status: 500 });
  }

  let brandId: string | null = null;
  if (auth.dbUser.role === "brand") {
    const { data: brand } = await supabase
      .from("brands")
      .select("id")
      .eq("user_id", auth.user.id)
      .single();
    brandId = brand?.id ?? null;
  }

  let engagedCreatorIds = new Set<string>();
  if (brandId) {
    const { data: brandProducts } = await supabase
      .from("products")
      .select("id")
      .eq("brand_id", brandId);
    const productIds = (brandProducts ?? []).map((p) => p.id);

    if (productIds.length > 0) {
      const { data: reactions } = await supabase
        .from("product_reactions")
        .select("creator_id")
        .in("product_id", productIds);
      engagedCreatorIds = new Set((reactions ?? []).map((r) => r.creator_id));
    }
  }

  const filtered = (creators ?? []).filter((c) => {
    if (c.visibility_level === "selective") {
      return engagedCreatorIds.has(c.id);
    }
    return true;
  });

  const mapped = filtered.map((c) => ({
    id: c.id,
    displayName: c.display_name,
    avatarUrl: c.avatar_url,
    bio: c.bio,
    categories: c.product_categories,
    subNiches: c.sub_niches,
    contentApproaches: c.content_approaches,
    contentFormat: c.content_format,
    creatorRole: c.creator_role,
    location: c.location,
    availabilityHours: c.monthly_availability_hours,
    audienceProfile: c.audience_profile as Record<string, unknown>,
    visibilityLevel: c.visibility_level,
  }));

  return NextResponse.json({
    creators: mapped,
    total: count ?? 0,
    page,
    limit,
  });
}
