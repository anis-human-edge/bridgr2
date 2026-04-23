"use client";

import { useFeatureFlagEnabled } from "posthog-js/react";

export type FeatureFlag =
  | "pro_dm_enabled"
  | "chinese_sourcing_visible"
  | "event_rsvp_enabled";

export function useFlag(flag: FeatureFlag): boolean {
  return useFeatureFlagEnabled(flag) ?? false;
}
