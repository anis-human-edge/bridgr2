import { getUser } from "@/lib/auth/get-user";
import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { BrandEventNight } from "@/components/event-night/brand-event-night";

export default async function BrandEventNightPage() {
  const auth = await getUser();
  if (!auth || auth.dbUser.role !== "brand") redirect("/sign-in");

  const supabase = await createSupabaseServer();

  const { data: cycle } = await supabase
    .from("cycles")
    .select("id, name, stage")
    .eq("stage", "event")
    .order("submission_opens_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!cycle) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-base px-6">
        <div className="text-center">
          <h1 className="font-serif text-2xl font-bold text-text-primary">
            No Active Event
          </h1>
          <p className="mt-2 text-text-secondary">
            There is no event night currently active. Check back when the cycle
            reaches the event stage.
          </p>
        </div>
      </div>
    );
  }

  const { data: attendee } = await supabase
    .from("event_attendees")
    .select("status")
    .eq("cycle_id", cycle.id)
    .eq("user_id", auth.user.id)
    .single();

  if (!attendee || attendee.status !== "checked_in") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-base px-6">
        <div className="text-center">
          <h1 className="font-serif text-2xl font-bold text-text-primary">
            Check-in Required
          </h1>
          <p className="mt-2 text-text-secondary">
            You need to check in at the event to access this page. Show your QR
            code to the event team.
          </p>
        </div>
      </div>
    );
  }

  const { data: brand } = await supabase
    .from("brands")
    .select("id")
    .eq("user_id", auth.user.id)
    .single();

  if (!brand) redirect("/brand/dashboard");

  const { data: matches } = await supabase
    .from("event_matches")
    .select(
      "id, creator_id, creators(id, display_name, avatar_url, product_categories)"
    )
    .eq("cycle_id", cycle.id)
    .eq("brand_id", brand.id)
    .eq("status", "confirmed");

  const { data: products } = await supabase
    .from("products")
    .select("id, name, commission_rate_pct")
    .eq("brand_id", brand.id)
    .eq("status", "approved");

  const creatorIds = (matches ?? []).map((m) => m.creator_id);
  let recentInteractions: Array<{
    creator_id: string;
    product_id: string;
    type: string;
    comment_text: string | null;
    created_at: string;
    products: { name: string } | null;
  }> = [];

  if (creatorIds.length > 0) {
    const { data: reactions } = await supabase
      .from("product_reactions")
      .select("creator_id, product_id, type, comment_text, created_at, products(name)")
      .in("creator_id", creatorIds)
      .in(
        "product_id",
        (products ?? []).map((p) => p.id)
      )
      .order("created_at", { ascending: false })
      .limit(50);

    recentInteractions = (reactions ?? []) as typeof recentInteractions;
  }

  return (
    <BrandEventNight
      cycleName={cycle.name}
      cycleId={cycle.id}
      matches={(matches ?? []).map((m) => ({
        matchId: m.id,
        creatorId: m.creator_id,
        displayName:
          (m.creators as unknown as { display_name: string })?.display_name ??
          "Creator",
        avatarUrl:
          (m.creators as unknown as { avatar_url: string | null })
            ?.avatar_url ?? null,
        categories:
          (
            m.creators as unknown as { product_categories: string[] }
          )?.product_categories ?? [],
      }))}
      products={(products ?? []).map((p) => ({
        id: p.id,
        name: p.name,
        commissionRatePct: p.commission_rate_pct,
      }))}
      recentInteractions={recentInteractions.map((r) => ({
        creatorId: r.creator_id,
        productName:
          (r.products as unknown as { name: string })?.name ?? "Product",
        type: r.type,
        commentText: r.comment_text,
        createdAt: r.created_at,
      }))}
    />
  );
}
