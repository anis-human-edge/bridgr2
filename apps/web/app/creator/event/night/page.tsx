import { getUser } from "@/lib/auth/get-user";
import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { CreatorEventNight } from "@/components/event-night/creator-event-night";

export default async function CreatorEventNightPage() {
  const auth = await getUser();
  if (!auth || auth.dbUser.role !== "creator") redirect("/sign-in");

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

  const { data: creator } = await supabase
    .from("creators")
    .select("id")
    .eq("user_id", auth.user.id)
    .single();

  if (!creator) redirect("/creator/dashboard");

  const { data: matches } = await supabase
    .from("event_matches")
    .select(
      "id, brand_id, brands(id, company_name, products(id, name, commission_rate_pct, category))"
    )
    .eq("cycle_id", cycle.id)
    .eq("creator_id", creator.id)
    .eq("status", "confirmed");

  const brandProductIds = (matches ?? []).flatMap((m) => {
    const brand = m.brands as unknown as {
      products: Array<{ id: string }>;
    } | null;
    return brand?.products?.map((p) => p.id) ?? [];
  });

  let myComments: Array<{
    product_id: string;
    comment_text: string | null;
    created_at: string;
  }> = [];

  if (brandProductIds.length > 0) {
    const { data: reactions } = await supabase
      .from("product_reactions")
      .select("product_id, comment_text, created_at")
      .eq("creator_id", creator.id)
      .eq("type", "comment")
      .in("product_id", brandProductIds)
      .order("created_at", { ascending: false });

    myComments = (reactions ?? []) as typeof myComments;
  }

  return (
    <CreatorEventNight
      cycleName={cycle.name}
      matches={(matches ?? []).map((m) => {
        const brand = m.brands as unknown as {
          id: string;
          company_name: string;
          products: Array<{
            id: string;
            name: string;
            commission_rate_pct: number;
            category: string;
          }>;
        } | null;
        return {
          matchId: m.id,
          brandName: brand?.company_name ?? "Brand",
          products: (brand?.products ?? []).map((p) => ({
            id: p.id,
            name: p.name,
            commissionRatePct: p.commission_rate_pct,
            category: p.category,
            myComment:
              myComments.find((c) => c.product_id === p.id)?.comment_text ??
              null,
          })),
        };
      })}
    />
  );
}
