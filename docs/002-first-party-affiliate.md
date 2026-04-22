# ADR 002: First-party custom affiliate tracking

**Status:** Accepted
**Date:** 2026-04-22
**Decision owner:** Founding team

---

## Context

Commission payouts to creators are computed from click-to-conversion attribution. Money moves based on this data, so it must be accurate, auditable, and ours to correct. The platform also promises creators that commission is deducted transparently and paid on a fixed monthly cycle, so the tracking system has to support per-deal reporting that creators can verify.

Three constraints shape the decision:

1. **Attribution is the product.** The trust layer between brands and creators depends on commission being correct. Disputes over attribution would destroy the platform's credibility faster than any other failure mode.
2. **Third-party cookies are dying.** Safari blocks them by default, Chrome is phasing them out, and iOS privacy changes have already broken most off-the-shelf affiliate networks for mobile traffic.
3. **The brand provides the buy link.** Brands sell on their own e-commerce site, TikTok Shop, Amazon, or Shopify. We do not control checkout.

---

## Decision

Build a **first-party custom affiliate system**. No third-party vendor.

Architecture:
- Each `deal` row generates one `affiliate_links` row with a unique short code: `bridgr.co/r/:code`.
- `GET /r/:code` writes an `affiliate_events` row (type: click), sets a first-party cookie scoped to `bridgr.co` (90-day window), then 302-redirects to the brand's buy link with UTM parameters appended.
- Brands integrate a conversion webhook: `POST /api/affiliate/conversion` with `{ deal_code, revenue_pence, order_id, signature }`. We verify the signature with a per-brand secret.
- On conversion: write `affiliate_events` row (type: conversion), compute commission = revenue × `deals.commission_rate_pct`, deduct the platform fee, queue for Stripe Connect payout.
- All events are append-only. Disputes never mutate the event log, they add a correction record.

We never install third-party pixels on brand sites or our own pages.

---

## Consequences

**Positive**
- We own the attribution logic end to end. When a creator disputes a commission number, we can show them the exact click and conversion rows.
- No third-party cookie dependency. Attribution survives Safari, iOS, and the Chrome phase-out.
- GDPR surface is simpler: PII (IP hash, user-agent hash) stays on our infrastructure, no cross-border data sharing with an affiliate network.
- No monthly fee to Impact.com, Refersion, or similar (~£400/month at MVP scale).
- Our data, our features. We can add fraud detection, click deduplication, and multi-touch attribution as the product grows.

**Negative**
- We build and maintain it all. Click deduplication, bot filtering, attribution window logic, webhook signature verification, and audit tooling are our problem.
- Brands must integrate the conversion webhook. This is a real friction point in sales: a non-technical brand needs their engineer to add a 15-line Shopify script or equivalent. We will lose some brands over this.
- Fraud detection is on us. If a creator spoofs clicks or a brand under-reports conversions, we need our own signal to catch it.
- Postback failures (brand's webhook misfires) mean missed commissions. We need reconciliation: a weekly job that compares click counts vs reported conversions and flags anomalies.

**Neutral**
- The short-code redirect must be fast (<150ms). Edge runtime (Vercel Edge Functions) is the right place, not a regular Next.js API route.
- Cookie-based attribution assumes the buyer doesn't switch devices between click and purchase. Mobile-to-desktop handoff will leak. Acceptable for MVP.

---

## Alternatives considered

**Impact.com / Refersion / PartnerStack** (rejected)
- Pros: mature, fraud detection built-in, brand-side SDKs for most e-commerce platforms, reporting UIs.
- Cons: £400+/month at MVP scale, third-party pixel on brand sites (GDPR banner complications), shared data with other affiliate networks (competitive exposure), attribution opacity (we cannot fully audit the network's logic), and customer support layer between us and the data.

**Stripe's native affiliate** (rejected)
- Stripe does not have a first-class affiliate product. What exists is Stripe Connect for transfers, which we are using for payouts, not tracking. Mixing the two would confuse the architecture.

**Amazon Associates / TikTok Shop native** (rejected for core)
- Platform-specific affiliate programs exist but only cover that platform. We need cross-platform attribution because brands sell on their own sites too. We will integrate these as secondary attribution sources later, but the primary system must work universally.

---

## Revisit trigger

Revisit this ADR if:
- Disputes over attribution accuracy exceed 5% of payout volume in any month.
- Brand onboarding drops off specifically at the webhook integration step (measure in PostHog).
- We hit 1000+ deals per month and the maintenance burden of the custom system exceeds the cost of a vendor.
- A regulator (FCA, ASA) requires an externally audited attribution system for commission payments.

---

## References

- `bridgr-sdd.md` SPEC-025 (Affiliate tracking), SPEC-026 (Stripe Connect payouts)
- `bridgr-domain.md` Section 6.4 (Commission Flow)
- `bridgr-prd.md` Section 4.15 (Commission and Payout)
- `bridgr-master-spec.md` Section 10 (Tech Stack, "Affiliate tracking — Custom")
