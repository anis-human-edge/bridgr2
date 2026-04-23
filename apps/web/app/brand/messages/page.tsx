import { getUser } from "@/lib/auth/get-user";
import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { AuthNav } from "@/components/auth-nav";
import { Inbox } from "@/components/messaging/inbox";

export default async function BrandMessagesPage() {
  const auth = await getUser();
  if (!auth || auth.dbUser.role !== "brand") redirect("/sign-in");

  const supabase = await createSupabaseServer();

  const { data: brand } = await supabase
    .from("brands")
    .select("id")
    .eq("user_id", auth.user.id)
    .single();

  if (!brand) redirect("/brand/dashboard");

  const { data: threads } = await supabase
    .from("message_threads")
    .select("id, brand_id, creator_id, deal_id, unlock_source, updated_at, creators(display_name, user_id)")
    .eq("brand_id", brand.id)
    .order("updated_at", { ascending: false });

  const formattedThreads = (threads ?? []).map((t) => ({
    id: t.id,
    brand_id: (t.creators as unknown as { user_id: string })?.user_id ?? "",
    creator_id: (t.creators as unknown as { user_id: string })?.user_id ?? "",
    deal_id: t.deal_id,
    unlock_source: t.unlock_source,
    updated_at: t.updated_at,
    counterpartyName:
      (t.creators as unknown as { display_name: string })?.display_name ??
      "Creator",
  }));

  return (
    <div className="min-h-screen bg-bg-base">
      <AuthNav email={auth.dbUser.email} role={auth.dbUser.role} />
      <main className="mx-auto max-w-5xl px-6 py-8">
        <h1 className="mb-6 font-serif text-2xl font-bold text-brand-red">
          Messages
        </h1>
        <Inbox
          role="brand"
          userId={auth.user.id}
          initialThreads={formattedThreads}
        />
      </main>
    </div>
  );
}
