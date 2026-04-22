/**
 * Client-side visibility helpers that mirror RLS policies.
 *
 * These are NOT a security boundary. They exist so the UI can pre-filter
 * data and render correct empty states instead of relying on RLS to silently
 * strip rows. RLS (layer 1) and API route checks (layer 2) are the real
 * enforcement. This is layer 3.
 *
 * SPEC-004
 */

import type {
  UserRole,
  BrandVisibility,
  CreatorVisibility,
  ProductVisibility,
  ProductStatus,
} from "@bridgr/types";

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

/**
 * Whether the current user can view a product, given their role and
 * relationship to the product.
 *
 * Mirrors the products_select_* RLS policies.
 */
export function canViewProduct(
  userRole: UserRole | null,
  isOwner: boolean,
  productVisibility: ProductVisibility,
  productStatus: ProductStatus
): boolean {
  // Managers see everything
  if (userRole === "manager") return true;

  // Brand owner sees own products regardless of status or visibility
  if (isOwner) return true;

  // Non-approved products are invisible to non-owners
  if (productStatus !== "approved") return false;

  // public: any authenticated user
  if (productVisibility === "public") return userRole !== null;

  // registered_creators: creator role only
  if (productVisibility === "registered_creators") return userRole === "creator";

  // invite_only: only owner (handled above) and managers (handled above)
  return false;
}

// ---------------------------------------------------------------------------
// Creators
// ---------------------------------------------------------------------------

/**
 * Whether the current user can view a creator profile.
 *
 * Mirrors the creators_select_* RLS policies.
 *
 * For the `selective` visibility level, the caller must determine
 * `hasEngagedWithBrandProducts` before calling this function, because
 * that check requires a DB query.
 */
export function canViewCreator(
  userRole: UserRole | null,
  isOwner: boolean,
  creatorVisibility: CreatorVisibility,
  options?: { hasEngagedWithBrandProducts?: boolean }
): boolean {
  // Managers see everything
  if (userRole === "manager") return true;

  // Own profile always visible
  if (isOwner) return true;

  // open_all: any authenticated user
  if (creatorVisibility === "open_all") return userRole !== null;

  // open_to_brands: brand role only
  if (creatorVisibility === "open_to_brands") return userRole === "brand";

  // selective: brands whose products the creator has engaged with
  if (creatorVisibility === "selective") {
    return userRole === "brand" && (options?.hasEngagedWithBrandProducts ?? false);
  }

  // private: only self + managers (both handled above)
  return false;
}

// ---------------------------------------------------------------------------
// Brands
// ---------------------------------------------------------------------------

/**
 * Whether the current user can view a brand profile.
 *
 * Mirrors the brands_select_* RLS policies.
 *
 * For `selective` visibility, the caller must determine
 * `isRecognisedInCategory` before calling, because that requires a DB query.
 */
export function canViewBrand(
  userRole: UserRole | null,
  isOwner: boolean,
  brandVisibility: BrandVisibility,
  options?: { isRecognisedInCategory?: boolean }
): boolean {
  // Managers see everything
  if (userRole === "manager") return true;

  // Own brand always visible
  if (isOwner) return true;

  // open_all and product_only: any authenticated user
  if (brandVisibility === "open_all" || brandVisibility === "product_only") {
    return userRole !== null;
  }

  // selective: recognised-tier creators in matching category
  if (brandVisibility === "selective") {
    return userRole === "creator" && (options?.isRecognisedInCategory ?? false);
  }

  // private: only self + managers (both handled above)
  return false;
}

// ---------------------------------------------------------------------------
// AI Audits
// ---------------------------------------------------------------------------

/**
 * Whether the current user can view an AI audit.
 *
 * Mirrors the ai_audits_select_* RLS policies.
 * AI audits are never visible to creators.
 */
export function canViewAiAudit(
  userRole: UserRole | null,
  isProductOwner: boolean
): boolean {
  if (userRole === "manager") return true;
  if (userRole === "brand" && isProductOwner) return true;
  return false;
}

// ---------------------------------------------------------------------------
// Messaging
// ---------------------------------------------------------------------------

/**
 * Whether a message thread can be created between a brand and creator.
 *
 * Mirrors the can_create_message_thread() DB function and the
 * message_threads_insert_* RLS policies.
 */
export function canSendMessage(
  userRole: UserRole | null,
  hasDeal: boolean,
  hasMatch: boolean,
  hasRecentPromoteIntent: boolean,
  options?: { hasProSubscription?: boolean }
): boolean {
  if (userRole === null) return false;
  if (userRole === "manager") return true;

  // At least one unlock condition must be met
  if (hasDeal) return true;
  if (hasMatch) return true;
  if (hasRecentPromoteIntent) return true;
  if (options?.hasProSubscription) return true;

  return false;
}
