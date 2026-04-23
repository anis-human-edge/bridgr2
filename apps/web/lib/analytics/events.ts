import posthog from "posthog-js";
import { getServerPostHog } from "./posthog-server";

type PlannerStepEvent = {
  step: number;
  step_name: string;
};

type SignupEvent = {
  role: "brand" | "creator";
};

type ProductEvent = {
  product_id: string;
  product_name: string;
};

type ProductLikedEvent = ProductEvent & {
  is_first_time: boolean;
  creator_id: string;
};

type PromoteIntentEvent = ProductEvent & {
  creator_id: string;
};

type DealConfirmedEvent = {
  deal_id: string;
  product_id: string;
  brand_id: string;
  creator_id: string;
  commission_rate: number;
};

type AffiliateConversionEvent = {
  link_id: string;
  creator_id: string;
  product_id: string;
  revenue_pence: number;
};

export function trackPlannerStep(data: PlannerStepEvent) {
  if (typeof window === "undefined") return;
  posthog.capture("planner_step_complete", data);
}

export function trackSignupModalShown() {
  if (typeof window === "undefined") return;
  posthog.capture("signup_modal_shown");
}

export function trackSignupSuccess(data: SignupEvent) {
  if (typeof window === "undefined") return;
  posthog.capture("signup_success", data);
}

export function trackProductPublished(data: ProductEvent) {
  if (typeof window === "undefined") return;
  posthog.capture("product_published", data);
}

export function trackProductLiked(data: ProductLikedEvent) {
  if (typeof window === "undefined") return;
  posthog.capture("product_liked", data);
}

export function trackPromoteIntent(data: PromoteIntentEvent) {
  if (typeof window === "undefined") return;
  posthog.capture("promote_intent_fired", data);
}

export function trackDealConfirmed(data: DealConfirmedEvent) {
  if (typeof window === "undefined") return;
  posthog.capture("deal_confirmed", data);
}

export function trackAffiliateConversion(data: AffiliateConversionEvent) {
  if (typeof window === "undefined") return;
  posthog.capture("affiliate_conversion", data);
}

export function serverTrack(
  distinctId: string,
  event: string,
  properties?: Record<string, unknown>
) {
  const ph = getServerPostHog();
  if (!ph) return;
  ph.capture({ distinctId, event, properties });
}

export function identifyUser(
  userId: string,
  properties: Record<string, unknown>
) {
  if (typeof window === "undefined") return;
  posthog.identify(userId, properties);
}
