import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { getUser } from "@/lib/auth/get-user";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "", {
  apiVersion: "2026-03-25.dahlia",
});

export async function POST() {
  const auth = await getUser();
  if (!auth || auth.dbUser.role !== "creator") {
    return NextResponse.json(
      { error: "Creator access required" },
      { status: 403 }
    );
  }

  const supabase = await createSupabaseServer();

  const { data: creator } = await supabase
    .from("creators")
    .select("id, stripe_account_id")
    .eq("user_id", auth.user.id)
    .single();

  if (!creator) {
    return NextResponse.json(
      { error: "Creator profile not found" },
      { status: 404 }
    );
  }

  let accountId = creator.stripe_account_id;

  if (!accountId) {
    const account = await stripe.accounts.create({
      type: "express",
      country: "GB",
      email: auth.dbUser.email,
      capabilities: {
        transfers: { requested: true },
      },
    });
    accountId = account.id;

    await supabase
      .from("creators")
      .update({ stripe_account_id: accountId })
      .eq("id", creator.id);
  }

  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const accountLink = await stripe.accountLinks.create({
    account: accountId,
    refresh_url: `${origin}/api/stripe/connect/callback?refresh=true`,
    return_url: `${origin}/api/stripe/connect/callback?success=true`,
    type: "account_onboarding",
  });

  return NextResponse.json({ url: accountLink.url });
}
