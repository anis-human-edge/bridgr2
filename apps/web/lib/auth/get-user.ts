import { createSupabaseServer } from "@/lib/db/supabase-server";
import type { Tables } from "@bridgr/types";
import type { User } from "@supabase/supabase-js";

type AuthResult = {
  user: User;
  dbUser: Tables<"users">;
} | null;

export async function getUser(): Promise<AuthResult> {
  const supabase = await createSupabaseServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: dbUser } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!dbUser) return null;

  return { user, dbUser };
}
