import "server-only";
import { createSupabaseService } from "@/lib/db/supabase-service";
import type { Json } from "@bridgr/types";
import crypto from "crypto";

const TTL_HOURS = 24;

export function hashKey(input: unknown): string {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(input))
    .digest("hex");
}

export async function getCached<T>(key: string): Promise<T | null> {
  const supabase = createSupabaseService();
  const { data } = await supabase
    .from("ai_cache")
    .select("value")
    .eq("cache_key", key)
    .gt("expires_at", new Date().toISOString())
    .single();

  if (!data) return null;
  return data.value as T;
}

export async function setCache(key: string, value: unknown): Promise<void> {
  const supabase = createSupabaseService();
  const expiresAt = new Date(Date.now() + TTL_HOURS * 60 * 60 * 1000).toISOString();

  await supabase.from("ai_cache").upsert(
    {
      cache_key: key,
      value: value as Json,
      expires_at: expiresAt,
    },
    { onConflict: "cache_key" }
  );
}
