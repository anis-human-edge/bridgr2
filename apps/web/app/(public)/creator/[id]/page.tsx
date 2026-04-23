import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { getUser } from "@/lib/auth/get-user";
import { CreatorProfile } from "@/components/creator-profile/creator-profile";

type PageProps = {
  params: Promise<{ id: string }>;
};

async function getCreator(id: string) {
  const supabase = await createSupabaseServer();
  const { data } = await supabase
    .from("creators")
    .select("*")
    .eq("id", id)
    .single();
  return data;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const creator = await getCreator(id);

  if (!creator) return { title: "Creator not found" };

  return {
    title: `${creator.display_name} | Bridgr`,
    description:
      creator.bio?.slice(0, 160) ?? `${creator.display_name} on Bridgr.`,
    openGraph: {
      title: creator.display_name,
      description: creator.bio?.slice(0, 160) ?? "",
      type: "profile",
    },
  };
}

export default async function CreatorProfilePage({ params }: PageProps) {
  const { id } = await params;
  const creator = await getCreator(id);

  if (!creator) notFound();
  if (creator.application_status !== "approved") notFound();

  const auth = await getUser();
  const userRole = auth?.dbUser.role ?? null;
  const userId = auth?.user.id ?? null;
  const isOwner = userId === creator.user_id;

  if (!isOwner && userRole !== "manager") {
    if (creator.visibility_level === "private") {
      notFound();
    }

    if (creator.visibility_level === "selective" && userRole === "brand") {
      const supabase = await createSupabaseServer();
      const { data: brand } = await supabase
        .from("brands")
        .select("id")
        .eq("user_id", userId!)
        .single();

      if (brand) {
        const { data: products } = await supabase
          .from("products")
          .select("id")
          .eq("brand_id", brand.id);

        const productIds = (products ?? []).map((p) => p.id);

        if (productIds.length > 0) {
          const { count } = await supabase
            .from("product_reactions")
            .select("id", { count: "exact", head: true })
            .eq("creator_id", creator.id)
            .in("product_id", productIds);

          if (!count || count === 0) notFound();
        } else {
          notFound();
        }
      } else {
        notFound();
      }
    } else if (
      creator.visibility_level === "selective" &&
      userRole !== "brand"
    ) {
      notFound();
    }
  }

  const supabase = await createSupabaseServer();

  const [
    { count: reviewCount },
    { count: engagedProductCount },
  ] = await Promise.all([
    supabase
      .from("product_reactions")
      .select("id", { count: "exact", head: true })
      .eq("creator_id", creator.id)
      .eq("type", "comment"),
    supabase
      .from("product_reactions")
      .select("product_id", { count: "exact", head: true })
      .eq("creator_id", creator.id),
  ]);

  const audienceProfile = (creator.audience_profile ?? {}) as Record<
    string,
    unknown
  >;
  const collabPrefs = (creator.collaboration_preferences ?? {}) as Record<
    string,
    unknown
  >;
  const featuredUrls = (collabPrefs.featuredUrls ?? []) as string[];
  const platforms = (audienceProfile.platforms ?? []) as {
    platform: string;
    handle: string;
    followerRange: string;
  }[];

  const showExact = creator.visibility_level === "open_all";

  return (
    <CreatorProfile
      creator={{
        id: creator.id,
        displayName: creator.display_name,
        avatarUrl: creator.avatar_url,
        bio: creator.bio,
        location: creator.location,
        strengthPitch: creator.strength_pitch,
        categories: creator.product_categories,
        subNiches: creator.sub_niches,
        contentApproaches: creator.content_approaches,
        contentFormat: creator.content_format,
        creatorRole: creator.creator_role,
        authorityPillar: creator.authority_pillar,
      }}
      platforms={platforms}
      featuredUrls={featuredUrls}
      stats={{
        reviews: reviewCount ?? 0,
        productsEngaged: engagedProductCount ?? 0,
      }}
      showExactFollowers={showExact}
      isBrand={userRole === "brand"}
      isOwner={isOwner}
    />
  );
}
