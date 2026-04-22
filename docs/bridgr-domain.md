# Bridgr — Domain Document
### Domain model, entities, business rules, and platform glossary
**Version 1.0 — April 2026**

---

## 1. Domain Overview

Bridgr operates as a product launch trustpad and creator career launchpad at the intersection of three domains: market intelligence, progressive trust building, and event-driven deal confirmation. The platform's fundamental mechanism is the bilateral trust ledger — every interaction between brands and creators is recorded, surfaced to both parties, and accumulated into the structured knowledge base that makes commercial partnerships inevitable rather than speculative.

The domain has three actor types (Brand, Creator, Platform Manager), one temporal organising structure (Cycle), and five core processes (Intelligence, Trust Building, Engagement, Event, Deal). The critical design principle is that interaction data IS the product: every like, comment, score, profile view, and search query is not a vanity metric but a progressive investment of attention that builds the foundation for commercial commitment.

The implementation structure follows a clear progression: both sides sign up and build profiles → both interact with each other's profiles → interaction data accumulates knowledge, understanding, and trust → the monthly physical event converts accumulated digital trust into confirmed deals → deals generate content, commissions, and reputation data that feeds back into both profiles for the next cycle.

---

## 2. Actor Domains

### 2.1 Brand

A Brand is a commercial entity that has registered on the platform to submit products for creator evaluation and partnership. A Brand has exactly one User account, one Company profile, and one or more Products. A Brand operates within the platform's visibility rules and can only communicate with Creators through platform-controlled channels.

**Invariants:**
- A Brand must have at least one approved Product to participate in a Cycle
- A Brand's Company profile must be complete (all required fields populated) before any Product can be submitted
- A Brand cannot message a Creator unless a Deal, Match, or Interest signal exists between them
- A Brand sees Creator standing as a tier label only (Recognised / Active / New), never a numeric score

### 2.2 Creator

A Creator is an individual content producer who has registered on the platform to discover products, provide feedback, and establish brand partnerships. A Creator has exactly one User account, one Creator Profile, zero or more Platform Links, and zero or more Featured Content pieces.

**Invariants:**
- A Creator must have at least one Platform Link to be visible in discovery
- A Creator's visibility setting controls which Brands can see their profile
- A Creator's Standing Tier is computed per Cycle and cannot be directly edited by the Creator
- A Creator earns Standing through contribution quality, not follower count
- A Creator cannot message a Brand unless a Deal, Match, or Interest signal exists between them

### 2.3 Platform Manager

A Platform Manager is an internal team member with unredacted access to all platform data. Managers curate both sides, approve applications, manage scoring overrides, run events, and resolve disputes.

**Invariants:**
- A Manager can see all data for all Brands and Creators regardless of visibility settings
- A Manager can override any computed score with a required written reason
- A Manager can reorder Top 10 positions by a maximum of 2 positions from the computed rank
- All Manager actions are logged in an immutable audit trail

---

## 3. Core Entities

### 3.1 User

The authentication identity. Every actor has exactly one User. A User has a role (brand, creator, or manager) that determines their permissions, route access, and data visibility.

**Attributes:** id, email, password_hash, role, email_verified, created_at, last_login_at

**Business rules:**
- Role is immutable after registration
- A User can only hold one role — a person who is both a brand owner and a creator must register two separate accounts
- Email verification is required before any platform action

### 3.2 Brand (Company Profile)

The brand's public and operational identity on the platform.

**Attributes:** id, user_id, company_name, logo_url, founder_name, founder_bio, category, website, social_links, location, vat_number, visibility_level, created_at

**Visibility levels:**
- Open to all — full profile visible to anyone on the platform or web
- Product only (default) — product listing visible; founder bio hidden until creator engages
- Selective — full profile visible only to Recognised-tier creators in matching category
- Private — product visible in pool; brand profile hidden; contact via manager introduction only

### 3.3 Product

A physical product submitted by a Brand for launch intelligence analysis and creator evaluation. The central entity around which the platform's trust-building cycle revolves. A Product is not just a listing — it is a living intelligence object that accumulates market data (AI audit), creator feedback (reactions, comments, scores), and commercial signals (buy intent, promote intent, deals) over the course of each cycle.

**Attributes:** id, brand_id, name, tagline, description, hero_images, selling_points (array, max 5), category, subcategory, retail_price_gbp, commission_rate_pct, target_age_min, target_age_max, target_gender, certifications, buy_link, channel_links, status, visibility_level, created_at

**Lifecycle states:** draft → pending → approved → paused → removed

**Business rules:**
- Maximum 5 selling points, each maximum 120 characters
- Commission rate minimum 10%
- Manager approval required before a Product enters the pool (48-hour SLA)
- A Product can be paused by its Brand or by a Manager at any time
- Product images can be auto-extracted from channel URLs or manually uploaded
- Visibility setting controls which Creators can discover this Product in the pool

### 3.4 Creator Profile

The creator's professional identity on the platform — their career launchpad. Unlike social media profiles that represent a public persona, the Creator Profile represents a professional business identity built through demonstrated contribution quality. The profile accumulates platform credit (interaction history), brand feedback (deal ratings), and standing scores (contribution quality over time). This accumulated record IS the creator's professional credentials — their portfolio, their reputation, and their proof of commercial viability.

**Attributes:** id, user_id, display_name, avatar_url, bio, strength_pitch, date_of_birth, gender, authority_pillar, sub_niches, audience_profile, technical_capabilities (array), content_format, creator_role (UGC/Influencer/Hybrid), content_approaches (array), product_categories (array, max 3), collaboration_preferences, monthly_availability_hours, working_notes, visibility_level, created_at

**Visibility levels:**
- Open to all — full profile, exact stats, engagement rate
- Open to brands (default) — profile visible, follower counts as ranges
- Selective — profile visible only to brands whose products the creator has engaged with
- Private — entirely invisible to brands; visible to managers only

### 3.5 Platform Link

A creator's social media profile connection.

**Attributes:** id, creator_id, platform, url, follower_count, engagement_rate, data_source (oauth/self_reported), last_synced

### 3.6 Featured Content

A creator's showcased video or content piece.

**Attributes:** id, creator_id, url, title, platform, duration_seconds, view_count, like_count, save_count, is_pinned, display_order

**Business rules:**
- Maximum 6 featured content pieces per creator
- The first item (is_pinned = true) appears as the hero reel on the profile
- Stats (views, likes, saves) are self-reported initially; verified via API sync when OAuth is connected

### 3.7 Cycle

The monthly organising structure for all platform activity.

**Attributes:** id, name, stage, submission_opens_at, feedback_closes_at, top10_locked_at, top10_published_at, event_date, cycle_closes_at, created_by, created_at

**Stage sequence:** submission → audit → feedback → decision → top10 → event → results → archived

**Business rules:**
- Only one Cycle can be active at a time
- Stage transitions are triggered by Manager action (except audit, which auto-starts on product approval)
- Moving to the next stage is irreversible
- The "results" stage remains active until the Manager archives the cycle

### 3.8 AI Audit

The AI-generated market intelligence report for a Product.

**Attributes:** id, product_id, cycle_id, triggered_by, status, overall_score (0–100), market_value_gbp, growth_rate_pct, competitor_data (JSON), keyword_opportunities (JSON), creator_fit_by_subcategory (JSON), ai_recommendations (array), raw_llm_output, run_duration_ms, created_at

**Business rules:**
- Auto-triggered when a Product is approved by a Manager
- Can be manually re-triggered by the Brand (maximum once per 7 days) or by a Manager (unlimited)
- AI Audit data is private to the Brand and Manager — never visible to Creators
- Manager can override any AI Audit field with a written reason (logged in audit trail)

### 3.9 Product Reaction

A creator's engagement action on a Product.

**Attributes:** id, product_id, creator_id, type (like/comment/score/buy_intent/promote_intent), score_value, comment_text, identity_opt_in, sentiment (AI-classified), created_at

**Business rules:**
- Like is a toggle — a creator can like and unlike
- Score is 1–5, nullable (optional)
- Comment identity defaults to anonymous (category badge only); creator opts in per comment to show display name
- Buy intent records a click and optionally redirects to the product's buy link
- Promote intent sends a collaboration signal to the brand's dashboard
- Sentiment is auto-classified by AI into positive/constructive/concern
- All reactions feed into the Product's engagement_score in the Scoring system
- All reactions feed into the Creator's contribution_score in the Standing system

### 3.10 Deal

A confirmed partnership between a Brand and a Creator for a specific Product.

**Attributes:** id, cycle_id, brand_id, creator_id, product_id, initiated_by, initiation_source (event_night/platform_match/direct_message), commission_rate_pct, content_commitment (JSON: type, quantity, deadline), trial_products_sent, status, agreed_at, created_at

**Lifecycle states:** pending → active → completed → disputed → voided

**Business rules:**
- Both parties must confirm for a Deal to become active
- Each Deal generates a unique first-party affiliate link
- Content commitment specifies type (Reel/TikTok/YouTube/Blog), quantity, and deadline
- The Brand rates each submitted content piece 1–5 stars
- Commission is computed from affiliate link conversions and paid monthly via Stripe Connect
- Either party can raise a dispute, which pauses commission computation until resolved by a Manager

### 3.11 Score (Product Cycle Score and Creator Cycle Score)

Computed per entity per cycle. Used for ranking, Top 10 selection, and standing tier assignment.

**Product cycle score attributes:** id, product_id, cycle_id, ai_score, engagement_score, composite_score, category_rank, overall_rank, top10_eligible, top10_featured, score_locked, last_computed_at

**Creator cycle score attributes:** id, creator_id, cycle_id, contribution_score, relevance_score, composite_score, tier (new/active/recognised), category_rank, overall_rank, top10_featured, score_locked, last_computed_at

**Business rules:**
- Scores recompute automatically when underlying data changes (new reaction, new deal, new content)
- Scores are locked before Top 10 selection — no further changes after lock
- Manager can override any score with a written reason (logged)
- Scoring methodology is never exposed to brands or creators — only plain-English interpretations are shown

---

## 4. The Trust Ledger — Core Domain Concept

The Trust Ledger is not a single database table — it is the emergent property of all interaction data flowing between brands and creators across the platform. It represents the accumulated knowledge, understanding, and trust that both parties have built about each other through progressive engagement.

### 4.1 How Trust Accumulates (Brand → Creator)

A brand's trust in a creator builds through these progressive signals, from lightest to deepest:

1. **Discovery** — the creator appears in the brand's search results or AI recommendations (brand sees niche match, engagement rate, standing tier)
2. **Profile view** — the brand reads the creator's profile, watches featured videos, reviews deal history
3. **Like** — the brand explicitly signals interest in the creator (recorded as a brand signal on the creator's dashboard)
4. **Save** — the brand adds the creator to their shortlist for deeper consideration
5. **Product interaction** — the creator likes, comments, or scores the brand's product (the brand sees real, specific feedback from this person)
6. **Promote intent** — the creator explicitly signals they want to collaborate on this product
7. **Event meeting** — the brand meets the creator in person, having already reviewed all the above data
8. **Deal** — the culmination: both parties commit to a commercial partnership with full knowledge of each other

Each step adds a layer of knowledge. By step 7, the brand knows: what niche this creator operates in, what their audience looks like, how they engage with products in the category, what specific feedback they gave on this product, what their deal history and brand ratings look like, and what their featured content quality is. The deal at step 8 is not a leap of faith — it is an informed decision.

### 4.2 How Trust Accumulates (Creator → Brand)

A creator's trust in a brand builds through a parallel progression:

1. **AI intelligence** — the creator sees the product's market position, competitive landscape, and match score in the discovery browser
2. **Product profile** — the creator reads the full product story, selling points, certifications, founder note
3. **Other creators' feedback** — the creator sees what other creators have commented and how sentiment trends
4. **Own interaction** — the creator engages (like, comment, score) and forms their own assessment
5. **Brand signals** — the creator sees that the brand viewed their profile, liked their profile, found them via search (evidence that the brand is actively interested)
6. **Event meeting** — the creator meets the brand in person, having already evaluated the product and seen the brand's engagement behaviour
7. **Deal** — both parties commit, each knowing the other has invested progressive attention

### 4.3 Why This Matters Architecturally

The Trust Ledger means every interaction entity in the system serves a dual purpose: it is both a user action AND a trust signal. The `product_reactions` table doesn't just record "who liked what" — it records "this creator invested attention in this brand's product." The `brand_creator_signals` table doesn't just record "who viewed what" — it records "this brand invested attention in this creator's profile."

This dual purpose shapes every design decision: dashboards show both sides of the ledger (what you did + what they did about you), discovery browsers show match percentages (how deeply the system thinks trust could develop), and the event is positioned as the moment when accumulated digital trust converts into physical trust and commercial commitment.

---

## 5. Aggregate Interaction Entities

These entities aggregate across all of a user's interactions and are surfaced in dashboards and profiles.

### 4.1 Platform Credit (Creator)

A computed aggregate of all creator interactions across all cycles: total products liked, total comments given, total buy intent clicks, total promote signals sent, total products scored, total DMs sent.

Surfaced on the creator's published profile and dashboard. Represents the creator's "reputation by action" — brands can see that this creator actively engages with the platform.

### 4.2 Brand Signals (Creator Dashboard)

A feed of all brand actions related to a specific creator: profile views, profile likes, profile saves, search appearances (including the exact search query), video views.

Surfaced in the creator's dashboard as "Brand signals on you." Each signal shows the brand name, action type, and timestamp.

### 4.3 Creator Activity Feed (Brand Dashboard)

A feed of all creator actions on a specific brand's products: likes, comments (with text preview), buy intent clicks, promote signals, profile views, score submissions.

Surfaced in the brand's dashboard as "Creator activity on your products."

---

## 6. Key Domain Relationships

```
User (1) ──── (1) Brand ──── (1..*) Product
                                      │
                                      ├── (0..*) AI Audit
                                      ├── (0..*) Product Reaction ──── Creator
                                      ├── (0..*) Deal ──── Creator
                                      │                      │
                                      │                      ├── (0..*) Deal Content
                                      │                      ├── (0..*) Affiliate Link ── (0..*) Affiliate Event
                                      │                      └── (0..1) Dispute
                                      └── (1) Product Cycle Score ──── Cycle
                                      
User (1) ──── (1) Creator ──── (0..*) Platform Link
                                 ├── (0..*) Featured Content
                                 ├── (0..*) Product Reaction ──── Product
                                 ├── (0..*) Deal ──── Product
                                 └── (1) Creator Cycle Score ──── Cycle

Cycle (1) ──── (0..*) Product Cycle Score
           ├── (0..*) Creator Cycle Score
           ├── (0..1) Top 10 Announcement (Products)
           ├── (0..1) Top 10 Announcement (Creators)
           ├── (0..*) Event Attendee
           ├── (0..*) Event Match
           └── (0..*) Deal
```

---

## 7. Cross-Cutting Business Rules

### 6.1 Visibility Enforcement

Visibility is enforced at the database level via Row-Level Security (RLS), not at the application layer. This means:

- A Creator set to "Private" does not appear in any Brand query, any API response, or any UI element — not even as a count or a silhouette
- A Creator set to "Selective" appears only to Brands whose Products the Creator has engaged with — the RLS policy checks for an existing Product Reaction row
- A Brand set to "Selective" appears only to Recognised-tier Creators in matching categories — the RLS policy joins to Creator Cycle Scores and Creator Categories
- Managers bypass all RLS policies via a service-role connection

### 6.2 Messaging Unlock Rules

A messaging thread can only be opened when one of these conditions is met:
- A Deal exists between the two parties (status: active or completed)
- A Manager has created an Event Match between the two parties
- A Creator has submitted a Promote Intent signal on the Brand's product (Brand can reply once)
- The Creator has a Pro subscription and uses Private DM (subscription-gated)

### 6.3 Score Transparency Rules

- Every displayed score must be paired with a plain-English interpretation
- The "How is this calculated?" disclosure explains the concept but never reveals the model, weights, or methodology
- Trend indicators (↑/↓/=) are always shown relative to the prior cycle
- AI-generated content is always visually distinguished from human-authored content (purple accent + ✦ prefix)

### 6.4 Commission Flow

```
Creator content published
  → Affiliate link activated
  → Customer clicks link → Affiliate Event (type: click) recorded
  → Customer completes purchase → Affiliate Event (type: conversion) recorded
  → Monthly payout cycle: aggregate all conversions per creator
  → Compute: gross commission → deduct platform margin → net payout
  → Stripe Connect transfer → Payout record created (status: paid)
  → Creator notified of payment
```

### 6.5 Dispute Resolution

- Either party can raise a dispute on any active Deal
- Dispute creation pauses commission computation on that Deal immediately
- Manager reviews the dispute, contacts both parties via in-platform messages
- Resolution options: adjust commission / void deal / confirm original terms / partial resolution
- All dispute actions are logged in an immutable audit trail
- Dispute resolution cannot be appealed — Manager's decision is final

---

## 8. Domain Glossary

| Term | Definition |
|------|-----------|
| Authority pillar | The creator's primary niche expertise area (e.g. "Skincare — Ingredient science & formulation") |
| Bilateral trust ledger | The emergent property of all interaction data flowing between brands and creators — the accumulated knowledge, understanding, and trust that both parties have built about each other through progressive engagement |
| Composite score | A weighted combination of AI score and engagement score (for products) or contribution score and relevance score (for creators) |
| Contribution score | A measure of a creator's feedback quality and depth, computed from their reactions, comments, and scores on products |
| Cycle | A monthly period during which the platform runs through its complete process: submission → audit → feedback → decision → event → results |
| Deal | A confirmed partnership between a brand and a creator for a specific product, including commission rate and content commitment |
| Engagement score | A measure of how much creator activity a product has attracted during the current cycle |
| Event Match | A manager-confirmed pairing of a brand and creator for the monthly event, enabling pre-event communication |
| Featured Launch | A premium event slot where a brand gets a 3-minute floor pitch, demo station, and priority matching |
| Interest signal | A creator's explicit indication that they want to promote a product (distinct from a like or comment) |
| Launch trustpad | Bridgr's positioning for brands: the ideal infrastructure to launch a product into a new market with AI intelligence, real creator feedback, and local community activation |
| Creator launchpad | Bridgr's positioning for creators: the ideal infrastructure to build a professional creator identity through recognised contributions, vetted product access, and long-term brand partnerships |
| Platform credit | The aggregate count of all interactions a creator has performed on the platform across all cycles |
| Product pool | The collection of all approved, visible products available for creator discovery and engagement |
| Relevance score | A measure of how well a creator's content niche matches the product categories they engage with |
| Standing | The creator's computed tier (New / Active / Recognised) based on their contribution and relevance scores |
| Strength pitch | A creator's one-sentence description of their unique content style, displayed prominently on their profile |
| Top 10 | The monthly ranked list of the highest-scoring 10 products and 10 creators, published before the event |
| Trial track | A free event participation option where brands ship product samples to interested creators without a floor pitch |
| UGC | User-generated content — content created by the creator for the brand to post on the brand's own channels |
| Visibility level | A user-controlled setting determining who can view their profile (Open to all / Open to brands / Selective / Private) |

---

*Domain Document v1.0 — Bridgr Platform — April 2026*
