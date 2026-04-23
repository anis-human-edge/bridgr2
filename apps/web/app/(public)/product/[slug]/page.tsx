import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { getUser } from "@/lib/auth/get-user";
import { ProductProfile } from "@/components/product-profile/product-profile";
import { ProductChatbot } from "@/components/product-profile/product-chatbot";

type PageProps = {
  params: Promise<{ slug: string }>;
};

async function getProduct(slug: string) {
  const supabase = await createSupabaseServer();

  const { data: product } = await supabase
    .from("products")
    .select("*, brands(company_name, founder_name, founder_bio, logo_url)")
    .eq("slug", slug)
    .single();

  return product;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    return { title: "Product not found" };
  }

  const priceGbp = (product.retail_price_pence / 100).toFixed(2);

  return {
    title: `${product.name} | Bridgr`,
    description:
      product.tagline ??
      product.description?.slice(0, 160) ??
      `${product.name} on Bridgr.`,
    openGraph: {
      title: product.name,
      description:
        product.tagline ?? product.description?.slice(0, 160) ?? "",
      images: product.hero_images?.[0]
        ? [{ url: product.hero_images[0], width: 1200, height: 630 }]
        : [],
      type: "website",
    },
    other: {
      "product:price:amount": priceGbp,
      "product:price:currency": "GBP",
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);

  // Fail closed: show empty page, not 403
  if (!product) {
    notFound();
  }

  const auth = await getUser();
  const userRole = auth?.dbUser.role ?? null;
  const userId = auth?.user.id ?? null;

  // Determine if the current user owns this product (brand user_id match)
  const supabase = await createSupabaseServer();
  let isOwner = false;
  if (userId) {
    const { data: brand } = await supabase
      .from("brands")
      .select("user_id")
      .eq("id", product.brand_id)
      .single();
    isOwner = brand?.user_id === userId;
  }

  // Visibility check: non-owners can only see approved products
  // Fail closed: show notFound instead of 403
  if (!isOwner && userRole !== "manager") {
    if (product.status !== "approved") {
      notFound();
    }
    // Additional visibility_level checks
    if (product.visibility_level === "invite_only") {
      notFound();
    }
    if (
      product.visibility_level === "registered_creators" &&
      userRole !== "creator"
    ) {
      notFound();
    }
  }

  // Fetch reaction counts
  const [
    { count: likeCount },
    { count: commentCount },
    { count: buyIntentCount },
    { count: promoteIntentCount },
  ] = await Promise.all([
    supabase
      .from("product_reactions")
      .select("*", { count: "exact", head: true })
      .eq("product_id", product.id)
      .eq("type", "like"),
    supabase
      .from("product_reactions")
      .select("*", { count: "exact", head: true })
      .eq("product_id", product.id)
      .eq("type", "comment"),
    supabase
      .from("product_reactions")
      .select("*", { count: "exact", head: true })
      .eq("product_id", product.id)
      .eq("type", "buy_intent"),
    supabase
      .from("product_reactions")
      .select("*", { count: "exact", head: true })
      .eq("product_id", product.id)
      .eq("type", "promote_intent"),
  ]);

  // Check if user has already liked
  let userHasLiked = false;
  if (userId) {
    const { data: existingLike } = await supabase
      .from("product_reactions")
      .select("id")
      .eq("product_id", product.id)
      .eq("creator_id", userId)
      .eq("type", "like")
      .maybeSingle();
    userHasLiked = !!existingLike;
  }

  const brand = product.brands as unknown as {
    company_name: string;
    founder_name: string | null;
    founder_bio: string | null;
    logo_url: string | null;
  } | null;

  return (
    <>
      <ProductProfile
        product={product}
        brand={brand}
        userRole={userRole}
        isOwner={isOwner}
        isAuthenticated={!!userId}
        userId={userId}
        initialCounts={{
          likes: likeCount ?? 0,
          comments: commentCount ?? 0,
          buyIntents: buyIntentCount ?? 0,
          promoteIntents: promoteIntentCount ?? 0,
        }}
        initialUserHasLiked={userHasLiked}
      />
      <ProductChatbot productId={product.id} />
    </>
  );
}
