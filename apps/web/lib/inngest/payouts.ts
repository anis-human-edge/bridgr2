import { inngest } from "./client";
import { createSupabaseService } from "@/lib/db/supabase-service";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "", {
  apiVersion: "2026-03-25.dahlia",
});

const MINIMUM_PAYOUT_PENCE = 2500;
const PLATFORM_FEE_RATE = 0.10;

export const processCreatorPayouts = inngest.createFunction(
  {
    id: "process-creator-payouts",
    name: "Process Creator Payouts",
    triggers: [{ cron: "0 9 * * 1" }],
    retries: 2,
  },
  async () => {
    const supabase = createSupabaseService();

    const { data: creators } = await supabase
      .from("creators")
      .select("id, stripe_account_id")
      .not("stripe_account_id", "is", null);

    if (!creators || creators.length === 0) {
      return { message: "No creators with Stripe accounts" };
    }

    const now = new Date();
    const periodEnd = now.toISOString();
    const periodStart = new Date(
      now.getTime() - 7 * 24 * 60 * 60 * 1000
    ).toISOString();

    let payoutsProcessed = 0;

    for (const creator of creators) {
      const { data: events } = await supabase
        .from("affiliate_events")
        .select("commission_pence, deal_id, id")
        .eq("type", "conversion")
        .is("payout_id", null)
        .in(
          "deal_id",
          (
            await supabase
              .from("deals")
              .select("id")
              .eq("creator_id", creator.id)
          ).data?.map((d) => d.id) ?? []
        );

      if (!events || events.length === 0) continue;

      const grossCommission = events.reduce(
        (sum, e) => sum + (e.commission_pence ?? 0),
        0
      );

      if (grossCommission < MINIMUM_PAYOUT_PENCE) continue;

      const platformFee = Math.round(grossCommission * PLATFORM_FEE_RATE);
      const netPayout = grossCommission - platformFee;

      const { data: payout, error: insertError } = await supabase
        .from("payouts")
        .insert({
          creator_id: creator.id,
          gross_commission_pence: grossCommission,
          platform_fee_pence: platformFee,
          net_payout_pence: netPayout,
          period_start: periodStart,
          period_end: periodEnd,
          status: "processing",
        })
        .select("id")
        .single();

      if (insertError || !payout) continue;

      try {
        const transfer = await stripe.transfers.create({
          amount: netPayout,
          currency: "gbp",
          destination: creator.stripe_account_id!,
          description: `Bridgr payout ${payout.id}`,
        });

        await supabase
          .from("payouts")
          .update({
            status: "paid",
            stripe_transfer_id: transfer.id,
            paid_at: new Date().toISOString(),
          })
          .eq("id", payout.id);

        for (const event of events) {
          await supabase
            .from("affiliate_events")
            .update({ payout_id: payout.id })
            .eq("id", event.id);
        }

        payoutsProcessed++;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Stripe transfer failed";
        await supabase
          .from("payouts")
          .update({ status: "failed", failure_reason: errorMessage })
          .eq("id", payout.id);
      }
    }

    return { payoutsProcessed };
  }
);
