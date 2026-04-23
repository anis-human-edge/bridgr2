import { redirect, notFound } from "next/navigation";
import { getUser } from "@/lib/auth/get-user";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { AuthNav } from "@/components/auth-nav";
import { CreatorEditor } from "@/components/creator-editor/creator-editor";

export const metadata = {
  title: "Edit Creator Profile | Bridgr",
};

export default async function CreatorProfileEditPage() {
  const auth = await getUser();
  if (!auth) redirect("/sign-in");
  if (auth.dbUser.role !== "creator" && auth.dbUser.role !== "manager") {
    redirect("/");
  }

  const supabase = await createSupabaseServer();
  const { data: creator } = await supabase
    .from("creators")
    .select("*")
    .eq("user_id", auth.user.id)
    .single();

  if (!creator) notFound();

  return (
    <div className="min-h-screen bg-bg-base">
      <AuthNav email={auth.dbUser.email} role={auth.dbUser.role} />
      <CreatorEditor creator={creator} />
    </div>
  );
}
