# Bridgr — Spec-Driven Development Document

**Version 1.0 — April 2026**
**For: Claude Code Agent**
**Methodology: Spec-Driven Development (SDD)**

---

## 0. How To Use This Document

This document is the complete build plan for Bridgr. It is organised as 34 atomic specs (SPEC-001 to SPEC-034), sequenced for execution.

**Working rules for Claude Code:**

1. Execute specs in order. Do not skip ahead.
2. Do not start a spec until its dependencies are merged.
3. Every spec must be completed in its own branch with a PR that references the SPEC-ID.
4. After each spec, run the verification block before moving on.
5. If a spec's acceptance criteria cannot be met with the information given, stop and ask. Do not invent scope.
6. Respect the visibility architecture (Section 6 of the master spec) at every layer — Postgres RLS, API middleware, UI filtering.
7. Every AI-generated UI element must be visually distinguished (purple `#3d3075` + ✦ prefix).
8. Every commit message format: `feat(bridgr): [SPEC-XXX] short description`.

**Reference documents** (already in the repo as `/docs/`):
- `bridgr-context.md` — business and market context
- `bridgr-domain.md` — entities, invariants, glossary
- `bridgr-prd.md` — functional requirements, user journeys
- `bridgr-master-spec.md` — complete product brief

When a spec is ambiguous, resolve in this priority order: master-spec → domain → PRD → context.

---

## 1. North Star

Bridgr is the product launch trustpad. Brands launch skincare, health, and wellness products with AI-native market intelligence plus real-time feedback from local creators. Creators build professionally recognised profiles, access vetted products, and earn commission income.

**The one principle that governs every build decision:**

*The interaction data IS the product. Every action by either side must build knowledge, understanding, and trust that makes the commercial partnership inevitable rather than speculative.*

---

## 2. Tech Stack (Locked)

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js 14 (App Router) | SSR for public pages, CSR for dashboards |
| Language | TypeScript (strict mode) | No `any` unless justified in a comment |
| Styling | Tailwind CSS + CSS variables for tokens | Dark warm palette (see design system) |
| UI primitives | shadcn/ui + Radix | Customised to Bridgr tokens |
| Auth | Clerk | OAuth social login + role-based access |
| Database | Supabase (PostgreSQL) | RLS enforces visibility rules at DB level |
| Realtime | Supabase Realtime (Postgres CDC) | Reaction counts, deal confirmations |
| AI | OpenAI GPT-4o + Perplexity API | GPT-4o for synthesis, Perplexity for live web research |
| Jobs | Inngest | AI audits, score recomputation, payouts |
| Storage | Cloudflare R2 | Product images, avatars, PDF reports |
| Email | Resend + React Email | Transactional only |
| Payments | Stripe Connect (UK) | Creator payouts, platform fee |
| Analytics | PostHog | Funnels, session replay, feature flags |
| Affiliate | Custom (Next.js API + Supabase) | First-party redirects, no third-party dependency |
| Testing | Vitest + Playwright | Unit + E2E |
| Deployment | Vercel (frontend) + Supabase (DB) | Preview deploys on every PR |

---

## 3. Repo Layout

```
bridgr/
├── apps/
│   └── web/                    # Next.js app
│       ├── app/                # App Router
│       │   ├── (public)/       # Landing, planner, public product profiles
│       │   ├── (auth)/         # Sign-in / sign-up
│       │   ├── brand/          # Brand-role authenticated routes
│       │   ├── creator/        # Creator-role authenticated routes
│       │   ├── admin/          # Manager-only routes
│       │   └── api/            # Route handlers
│       ├── components/
│       ├── lib/
│       │   ├── ai/             # GPT-4o + Perplexity clients
│       │   ├── db/             # Supabase client + queries
│       │   ├── inngest/        # Background job definitions
│       │   └── visibility/     # Central visibility filter
│       └── emails/             # React Email templates
├── packages/
│   ├── ui/                     # Shared shadcn components
│   └── types/                  # Shared TypeScript types
├── supabase/
│   ├── migrations/             # SQL migrations
│   ├── seed/                   # Seed data for local dev
│   └── rls/                    # Row-level security policies
├── docs/                       # The 4 source docs
└── specs/                      # This SDD + per-spec docs
```

---

## 4. Build Phases

| Phase | Specs | Output |
|---|---|---|
| Phase 0 — Foundation | SPEC-001 to SPEC-004 | Repo, DB schema, auth, RLS |
| Phase 1 — Public acquisition | SPEC-005 to SPEC-008 | Landing, planner, AI engine, sign-up |
| Phase 2 — Brand product surface | SPEC-009 to SPEC-013 | Editor, live profile, chatbot, dashboard, creator discovery |
| Phase 3 — Creator journey | SPEC-014 to SPEC-018 | Planner, editor, profile, pool, dashboard |
| Phase 4 — Cycle + event engine | SPEC-019 to SPEC-024 | Cycles, AI audits, scoring, Top 10, event night, deals |
| Phase 5 — Commerce | SPEC-025 to SPEC-027 | Affiliate tracking, payouts, messaging |
| Phase 6 — Manager dashboard | SPEC-028 to SPEC-031 | Admin screens, applications, scoring oversight, disputes |
| Phase 7 — Polish | SPEC-032 to SPEC-034 | Email, analytics, PDF export |

---

## 5. Design Tokens (Non-Negotiable)

Define these as CSS variables in `apps/web/app/globals.css` during SPEC-001. Every component consumes these. No ad-hoc colours, no inline hex codes, no default shadcn blues.

```css
:root {
  /* Backgrounds */
  --bg-base: #0d0e14;
  --bg-panel: #11121a;
  --bg-card: #1c1f2e;
  --bg-card-hover: #222538;

  /* Role-coded */
  --brand-red: #c03b1b;        /* Brand-facing UI + primary CTAs */
  --creator-green: #1c5c3f;    /* Creator-facing UI */
  --ai-purple: #3d3075;        /* AI-generated content (always ✦ prefix) */
  --manager-amber: #c49a3c;    /* Manager-only data */

  /* Data + accents */
  --amber-gold: #c9a245;       /* Scores, data highlights */
  --success-green: #3aaa78;    /* Success states */

  /* Text */
  --text-primary: #f2ede4;
  --text-secondary: #a09890;
  --text-muted: #5a6070;

  /* Forms */
  --form-border: 1.5px solid rgba(255, 255, 255, 0.08);
  --form-radius: 10px;
  --form-focus: #c9a245;
}
```

**Fonts** (load via `next/font`):
- `Plus Jakarta Sans` — body, forms, labels
- `Playfair Display` — serif headlines, large numbers, product names
- `DM Mono` — data values, codes, timestamps, scores

---

# PHASE 0 — FOUNDATION

---

## SPEC-001 — Project Bootstrap

### Summary
Initialise the monorepo, Next.js 14 app, Tailwind, TypeScript, design tokens, fonts, and base layout.

### Motivation
Every subsequent spec depends on a clean foundation with locked tokens and typography so UI consistency is structural, not cosmetic.

### Detailed Design
1. Initialise pnpm workspace at repo root.
2. Create `apps/web` with `create-next-app@latest` — App Router, TypeScript, Tailwind, ESLint, src dir disabled.
3. Install core deps: `@clerk/nextjs`, `@supabase/supabase-js`, `@supabase/ssr`, `zod`, `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge`.
4. Install shadcn/ui — run `pnpm dlx shadcn@latest init` with dark theme, CSS variables, custom tokens (from Section 5).
5. Load fonts via `next/font/google` in `app/layout.tsx`. Expose as `--font-sans`, `--font-serif`, `--font-mono` CSS variables.
6. Configure Tailwind to use token variables in `tailwind.config.ts`. No raw hex codes anywhere in the Tailwind config outside of the root CSS variables.
7. Create `packages/ui` and `packages/types`. Wire pnpm workspace.
8. Add `.env.example` with all required keys: Clerk, Supabase, OpenAI, Perplexity, Inngest, R2, Resend, Stripe, PostHog.
9. Add `README.md` with local dev instructions.
10. Add ESLint rules: no inline hex colours, no `any` without comment justification.
11. Set up Husky pre-commit hook: run `pnpm lint` + `pnpm typecheck`.

### Acceptance Criteria
- [ ] `pnpm dev` starts Next.js on localhost:3000 with a placeholder home page using the dark warm palette.
- [ ] Fonts render correctly (inspect element shows the three font families applied).
- [ ] All CSS variables from Section 5 resolve in DevTools on `<html>`.
- [ ] ESLint rejects `#abc123` style hex values in component files.
- [ ] `pnpm typecheck` passes in strict mode.
- [ ] `.env.example` lists every third-party key.

### Verification
```bash
pnpm install
pnpm dev
# In another terminal
curl -s http://localhost:3000 | grep "bg-base"
pnpm typecheck
pnpm lint
```

---

## SPEC-002 — Supabase Schema + Migrations

### Summary
Create the complete database schema from the entity list in the master spec, version-controlled as migrations.

### Motivation
The data model is the contract for every feature. Building it first prevents retrofits.

### Detailed Design

Initialise local Supabase with `supabase init`. Create migrations in order:

**Migration 001 — enums + extensions**
```sql
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";
create type user_role as enum ('brand', 'creator', 'manager');
create type visibility_level as enum ('open_all', 'default', 'selective', 'private');
create type product_status as enum ('pending', 'approved', 'paused', 'removed');
create type deal_status as enum ('pending', 'active', 'disputed', 'completed');
create type cycle_stage as enum ('submission', 'audit', 'feedback', 'decision', 'top10', 'event', 'results');
create type reaction_type as enum ('like', 'score', 'comment', 'buy_intent', 'promote_intent');
create type creator_tier as enum ('recognised', 'active', 'new');
```

**Migration 002 — users + brands + creators**

Implement the entity tables exactly as listed in master spec Section 8:
- `users` (id, clerk_id, email, role, created_at, visibility_level)
- `brands` (all fields from master spec)
- `products` (all fields including `commission_rate_pct`, `target_age_min`, `target_age_max`, visibility)
- `creators` (id, user_id, display_name, avatar_url, bio, categories[], platform_links jsonb, location, content_style_tags, availability_status, visibility_level)
- `creator_platform_links` (id, creator_id, platform, handle, url, follower_count_range)
- `creator_featured_content` (id, creator_id, url, title, platform, created_at)

**Migration 003 — AI + cycles**
- `ai_audits`
- `cycles`
- `product_cycle_scores`
- `creator_cycle_scores`

**Migration 004 — engagement**
- `product_reactions`
- `deals`
- `deal_content` (tracked deliverables)
- `affiliate_events`
- `messages`
- `disputes`

**Migration 005 — manager + audit trail**
- `manager_actions` (id, manager_id, action_type, target_id, reason, created_at) — immutable audit log
- `score_overrides` (id, cycle_id, target_id, original_score, override_score, reason, manager_id)

**Indexes:**
- `products(brand_id, status)`
- `product_reactions(product_id, created_at desc)`
- `ai_audits(product_id, cycle_id)`
- `messages(deal_id, sent_at)`
- GIN index on `creators.categories`
- GIN index on `products.target_gender` and skin_concerns tags

**Constraints:**
- Check constraint: `target_age_min <= target_age_max`
- Check constraint: `commission_rate_pct between 0 and 100`
- Foreign key from `products.brand_id` with `on delete restrict`
- Unique constraint on `users.clerk_id`

### Acceptance Criteria
- [ ] `supabase db reset` runs all migrations cleanly on a fresh DB.
- [ ] All 5 migrations are idempotent and reversible.
- [ ] A seed script populates 3 brands, 10 products, 15 creators, 1 active cycle for local dev.
- [ ] TypeScript types are generated to `packages/types/src/db.ts` via `supabase gen types typescript`.
- [ ] Every enum from the master spec is represented.
- [ ] Every invariant from `bridgr-domain.md` Section 2 is enforceable at the DB level (checks, FKs, or noted as RLS/app-level).

### Verification
```bash
supabase db reset
psql $DATABASE_URL -c "\dt public.*"   # Lists all tables
pnpm run db:types                      # Regenerates types
pnpm typecheck                          # No type errors
```

---

## SPEC-003 — Clerk Auth + Role Routing

### Summary
Wire Clerk for authentication. Map Clerk users to Supabase `users` rows. Route users to role-specific dashboards after sign-in.

### Motivation
Auth gates everything. A clean Clerk→Supabase sync means RLS policies (SPEC-004) can trust the `role` column.

### Detailed Design
1. Install `@clerk/nextjs`. Add `ClerkProvider` to `app/layout.tsx`.
2. Configure Clerk sign-in / sign-up pages at `/sign-in` and `/sign-up`.
3. Add Clerk middleware at `middleware.ts` protecting `/brand/*`, `/creator/*`, `/admin/*`.
4. Create a Clerk webhook endpoint at `/api/webhooks/clerk` that:
   - On `user.created`: inserts a `users` row in Supabase with the Clerk `id` as `clerk_id`, role defaulting to `NULL` until the user completes role selection.
   - On `user.updated`: syncs email changes.
   - On `user.deleted`: soft-deletes the Supabase row.
5. Verify webhook signatures using `svix`.
6. Create `lib/auth/getUser.ts` — server-side helper that returns `{ clerkUser, dbUser }` or `null`. Uses `auth()` from Clerk + a Supabase lookup.
7. Create a post-sign-up role selection page at `/onboarding` that asks "Are you a brand or a creator?" and writes the role back to Supabase.
8. Create a redirect rule: after sign-in, if `role` is null, go to `/onboarding`. Otherwise route to `/brand/dashboard` or `/creator/dashboard`. Manager role is assigned manually in DB (no self-signup).
9. Add a signed-in nav component that shows the user's role badge.

### Acceptance Criteria
- [ ] A new user signs up with email, lands on `/onboarding`, picks a role, and ends up on the correct dashboard.
- [ ] The Clerk webhook creates a Supabase `users` row with matching `clerk_id`.
- [ ] `getUser()` returns the joined Clerk + Supabase user in any server component.
- [ ] Accessing `/brand/dashboard` as a creator returns 403 or redirects to `/creator/dashboard`.
- [ ] Accessing `/admin/*` as a non-manager returns 404 (manager routes are invisible to non-managers).
- [ ] Webhook signature verification rejects forged requests.

### Verification
```bash
# Manual test
pnpm dev
# Sign up with two emails, assign one brand + one creator, verify dashboard routing
# In Supabase SQL editor:
select clerk_id, role from users;
```

---

## SPEC-004 — Row-Level Security Policies

### Summary
Enforce the visibility architecture (master spec Section 6) at the Postgres level with RLS policies.

### Motivation
Visibility rules are core trust infrastructure. They must be enforced where the data lives, not only in application code.

### Detailed Design

Enable RLS on every table. Create policies for each (user-role, operation) combination. Key policies:

**`products` table:**
- `select` (public role on `/product/:slug`): only `visibility_level = 'open_all'` or (`visibility_level = 'default'` and requester is a registered creator) or (`visibility_level = 'selective'` and requester has engaged with the brand).
- `select` (brand owner): always visible if `brand_id` matches their brand.
- `select` (manager): always visible.
- `insert` (brand role only, own `brand_id` only).
- `update` (brand owner only OR manager).

**`creators` table:**
- `select` rules mirror the 4 creator visibility levels.
- `select` (manager): always.

**`ai_audits` table:**
- `select` (brand owner of the product OR manager). No other role sees this.

**`product_cycle_scores` table:**
- `select` (brand owner): can see `ai_score`, `engagement_score`, `composite_score` for own products only. Cannot see rank position.
- `select` (manager): full access.
- Never exposed to creators.

**`creator_cycle_scores` table:**
- `select` (creator owner): can see own `tier` but not `composite_score`.
- `select` (manager): full access.
- Never exposed to brands.

**`messages` table:**
- `select` (sender or recipient only).
- `insert` gated by: deal exists, OR match exists, OR promote-intent signal fired within 30 days.

**`ai_audits`, `score_overrides`, `manager_actions`:**
- Manager-only, full stop.

Create a `visibility.sql` helper file containing reusable functions:
```sql
create function user_role() returns user_role as $$
  select role from users where clerk_id = auth.jwt()->>'sub'
$$ language sql stable;

create function user_id() returns uuid as $$
  select id from users where clerk_id = auth.jwt()->>'sub'
$$ language sql stable;
```

Mirror every RLS policy in a TypeScript `lib/visibility/` module so app code can pre-filter (defence in depth) and so UI can show correct empty states instead of 403s.

### Acceptance Criteria
- [ ] All 15+ tables have RLS enabled.
- [ ] A `tests/rls.test.ts` Playwright test creates fixture users with each role and verifies every visibility rule from master spec Section 6 is enforced.
- [ ] Specifically verified: a brand querying `ai_audits` for another brand's product returns 0 rows.
- [ ] A creator querying `product_cycle_scores` returns 0 rows regardless of product.
- [ ] A manager querying any table returns the full dataset.
- [ ] The `messages` insert is rejected when no deal/match/interest exists.
- [ ] Documentation in `/docs/rls-policies.md` lists every policy with plain-English intent.

### Verification
```bash
pnpm test:rls
# Expected: 30+ visibility tests all green
```

---

# PHASE 1 — PUBLIC ACQUISITION

---

## SPEC-005 — Landing Page

### Summary
Build the public landing page at `/` as specified in master spec Phase 1.

### Motivation
This is the single conversion surface for both brand and creator acquisition. Hitting the design bar is non-negotiable.

### Detailed Design

**File:** `app/(public)/page.tsx`

**Sections (in order):**
1. **Hero** — dual CTAs: "Launch my product" (brand red, routes to `/planner`) and "Find products to promote" (creator green, routes to `/creator/apply`). Headline in Playfair Display. Subheadline in Plus Jakarta Sans.
2. **Three-column platform flow** — Brand journey / Manager role / Creator journey. Role colours applied.
3. **Monthly flagship event section** — what it is, how the cycle works (6 stages from master spec Section 4), why it matters.
4. **Brand KPI pillars** — SEO presence, reviews & social proof, UGC, trust transfer, word-of-mouth cohort.
5. **Creator value** — discovery first, portfolio building, authentic conviction content.
6. **Positioning vs alternatives** — comparison table (Bridgr vs influencer agencies vs affiliate networks vs creator marketplaces vs social platform tools) with differentiators highlighted.
7. **Trust pillars** — editorial curation, physical trust, AI transparency, monthly cadence.
8. **Results section** — outcome metrics (use placeholder numbers for MVP, flagged as example data).
9. **Final CTA** — "I'm launching a product" → `/planner`.
10. **Footer** — minimal: legal links, contact.

**Motion:** Use `framer-motion` for section entrance animations. Stagger children. No autoplay videos. No scroll hijack.

**Responsive:** Desktop, tablet (768px), mobile (375px) all functional.

**SEO:** Next.js metadata API with OpenGraph tags, schema.org structured data for organisation.

### Acceptance Criteria
- [ ] Page loads at `/` in under 1.5s on a 4G connection (run Lighthouse).
- [ ] Lighthouse performance ≥ 90, accessibility ≥ 95, SEO = 100.
- [ ] Both CTAs route correctly.
- [ ] Mobile layout at 375px is fully functional with no horizontal scroll.
- [ ] Dark palette renders correctly, no default blues visible.
- [ ] Designer review: matches Phase 1 description in master spec.

### Verification
```bash
pnpm lighthouse /
pnpm test:e2e landing.spec.ts
```

---

## SPEC-006 — Brand Intelligence Planner (Structure)

### Summary
Build the 5-step planner UI at `/planner` with the three-pane layout, step navigation, and the accumulating right panel. No AI integration yet (demo data). AI wiring comes in SPEC-007.

### Motivation
The planner is the primary acquisition mechanic. The UX quality of the accumulating right panel is what converts free users into paid accounts.

### Detailed Design

**File:** `app/(public)/planner/page.tsx`

**Layout** (three fixed panes, full viewport height):
- Left sidebar (280px): step navigation, 5 numbered tiles, active/done state indicators, version footer at bottom.
- Centre (flexible): one step form at a time, scrollable fields, pinned progress bar + "Analyse ↗" button at bottom.
- Right panel (420px): single accumulating Product Intelligence Profile. Never resets. Each section starts greyed-out with dashed border.

**State management:** Zustand store `usePlannerStore` with:
- `currentStep: 1 | 2 | 3 | 4 | 5`
- `stepData: { step1: {}, step2: {}, ... }`
- `analysisState: { step1: 'pending' | 'loading' | 'ready', ... }`
- Persisted to localStorage under key `bridgr.planner.draft`.

**Step 1 fields:** Primary launch market (select), product category (select: Skincare/Health/Wellness), sales channel links (repeatable URL input), product description (textarea), key claims (textarea), retail price (number + currency), compliance certifications (tag input with suggestions: FDA, UKCA, CE, CPSR), additional target markets (multi-select).

**Step 2 fields:** Age range (**dual-handle slider** — both handles independently draggable, live number display, typing in either number box moves the slider, quick preset pills: 18+, 18–34, 25–44, 35–54, 45+), primary gender (radio), skin concerns / health goals (tag input), lifestyle interests (tag input), price sensitivity tier (select), primary purchase trigger (select), discovery channels (tag input).

**Step 3 fields:** Product name, competitors (repeatable input, max 5), primary differentiation (textarea), price positioning (select), primary competitive advantage (select).

**Step 4 fields:** Channel selection grid (TikTok Shop, Instagram/Reels, Amazon, Own Website, Retail/Pop-up, YouTube, Creator/Affiliate, Email/CRM, Other → reveals free-text), monthly marketing budget (range slider £500–£20k with live £ display), launch timeline (select), primary goal (select), target monthly revenue (number).

**Step 5 fields:** Known risks (textarea), 6-month commercial objectives (textarea), core value proposition (textarea), creator commission rate (toggle pills: 10%/15%/20%/25%/30%), trial product allocation (number).

**Right panel sections** (8 total, unlocked by step):
- 01 Product (step 1)
- 02 Market Size (step 1)
- 03 Target Audience (step 2)
- 04 Buying Behaviour (step 2)
- 05 Creator Match (step 2)
- 06 Competitive Position (step 3)
- 07 Launch Plan (step 4)
- 08 Market Readiness (step 5, score ring)

For this spec, populate with static demo data on "Analyse ↗" click after a 1.6s shimmer-load animation. Real AI comes in SPEC-007.

**Component contracts to create:**
- `<DualHandleSlider />` — critical UX component, reusable
- `<TagInput />` — with suggestion dropdown
- `<ChannelSelectionGrid />` — with "Other" reveal logic
- `<ScoreRing />` — SVG circular 0–100 indicator
- `<AnalysisSection />` — wraps each right-panel section with shimmer/filled/empty states

### Acceptance Criteria
- [ ] Three-pane layout renders correctly at 1440px desktop.
- [ ] Clicking a step in the left nav navigates to that step; completed steps show green check.
- [ ] Dual-handle slider: dragging either handle updates the live display; typing either number moves the slider; preset pills work bidirectionally.
- [ ] Right panel accumulates: sections from prior steps remain filled when moving to later steps.
- [ ] Shimmer animation lasts 1.6s, then populates.
- [ ] Form state persists across refresh via localStorage.
- [ ] At Step 5 "Analyse ↗" completion, the sign-up modal trigger fires (modal itself built in SPEC-008).
- [ ] Mobile (375px): collapses to a single-pane vertical flow with accordion right-panel preview below the form.

### Verification
```bash
pnpm test:e2e planner.spec.ts
# Specific test: dual-handle-slider.spec.ts — 8 interaction scenarios
```

---

## SPEC-007 — AI Intelligence Engine (Perplexity + GPT-4o)

### Summary
Wire real AI analysis into the planner's "Analyse ↗" button. Perplexity fetches live market data per step. GPT-4o synthesises into the structured right-panel sections.

### Motivation
The demo data in SPEC-006 converts no one. Real, step-specific market intelligence is the product's value proposition.

### Detailed Design

**File:** `lib/ai/`

**Create two clients:**
- `lib/ai/perplexity.ts` — wrapper around Perplexity API for live web search. Functions: `fetchMarketSize(category, market)`, `fetchCompetitorData(name_or_url)`, `fetchKeywordTrends(category, market)`.
- `lib/ai/openai.ts` — wrapper around OpenAI GPT-4o. Functions: `synthesiseMarketProfile(inputs, rawData)`, `scoreMarketReadiness(fullProfile)`.

**API route:** `POST /api/planner/analyse`
- Input: `{ step: 1 | 2 | 3 | 4 | 5, stepData, accumulatedData }`
- Output: strictly typed JSON matching each right-panel section schema.
- Implementation:
  1. Fire the relevant Perplexity queries in parallel.
  2. Feed raw results + user inputs into GPT-4o with a step-specific system prompt.
  3. Force JSON response via `response_format: { type: "json_object" }` + Zod validation.
  4. If GPT returns malformed JSON, retry once with an error message prepended.
  5. Cache results in Redis (Upstash) keyed by hash of inputs for 24 hours — expensive API calls should not re-run on refresh.

**Prompt design (example for Step 1):**
```
System: You are a market intelligence analyst for skincare, health, and wellness brands.
You will receive product inputs and live market research data.
Produce structured JSON matching the schema below. Be specific. Cite numbers.
Never fabricate market size figures — if the research data is insufficient, return null for that field with a note.

Schema: { product: {...}, market_size: {...} }

User input: {stepData}
Research data: {perplexityResults}
```

**Error handling:**
- If Perplexity is down, fall back to GPT-4o-only mode with a banner "Live market data temporarily unavailable; showing AI-estimated values."
- If GPT-4o fails, show an error state in the relevant right-panel section with a "Retry" button.
- All API errors logged to Sentry.

**Rate limiting:** 10 analyses per IP per hour (pre-auth). Increase to 100/user/hour post-auth.

### Acceptance Criteria
- [ ] A real user input on Step 1 returns real market size data from Perplexity within 6 seconds.
- [ ] All right-panel sections populate with AI content across the 5 steps.
- [ ] JSON validation rejects any response that does not match the Zod schema.
- [ ] Cache hit on identical inputs returns in < 200ms.
- [ ] Error states are handled gracefully (no blank sections, no UI crashes).
- [ ] All AI-generated text in the UI carries the ✦ prefix and purple accent (var(--ai-purple)).
- [ ] A "How is this calculated?" tooltip on each AI value explains the method in plain English without revealing the model or prompts.

### Verification
```bash
pnpm test:integration planner-ai.spec.ts
# Manual: Complete a real 5-step flow, verify all 8 right-panel sections contain non-placeholder data
```

---

## SPEC-008 — Sign-Up Conversion Modal

### Summary
Build the sign-up modal that appears after Step 5 analysis completes, uses the completed profile as the conversion incentive, and creates a brand account.

### Motivation
This is the single moment of commercial conversion from anonymous planner user to registered brand.

### Detailed Design

**Component:** `<SignUpModal />` mounted in `app/(public)/planner/page.tsx`.

**Triggers:**
- Automatically 2 seconds after Step 5 analysis completes.
- Manually via "Publish Profile & Export Report →" button in right panel footer.
- Manually via persistent "Preview sign-up →" in the planner nav.

**Content:**
- Eyebrow: "Your profile is ready"
- Headline (Playfair Display): "Publish your product. Export your intelligence."
- Three unlock cards side by side:
  1. 🌐 Live product profile page — "Visible to creators on Bridgr with full interaction layer" — Included
  2. 📊 Market intelligence report — "PDF export — all 8 profile sections with insights" — Included
  3. 💬 Creator signals dashboard — "Likes, comments, buy intent, collaboration requests" — Included
- Tab switcher: Create account / Log in
- Create account form: First name, Last name, Work email, Password → "Create account and publish profile →"
- Log in form: Email, Password → "Log in and continue →"
- Legal: "By creating an account you agree to Bridgr's Terms of Service and Privacy Policy"

**Flow:**
1. On submit, hit Clerk's `signUp.create()`.
2. On success: write the planner data to the Supabase `brands` + `products` tables as a draft product.
3. Fire the Clerk webhook which creates the `users` row (SPEC-003).
4. Show success state: green check circle, "Account created!", "Go to profile editor →".
5. Redirect to `/brand/product/{id}/edit` (SPEC-009).

**Edge case — user already exists:**
- If Clerk returns "email in use", switch the modal to the Log in tab with the email pre-filled. Show a friendly note: "Looks like you already have an account. Log in to continue."

### Acceptance Criteria
- [ ] Modal appears automatically 2s after Step 5 analysis completes.
- [ ] Creating an account with valid inputs succeeds, writes to Supabase, and redirects to the product editor.
- [ ] Account creation fills the `brands` table with planner metadata and creates a `products` row in `pending` status.
- [ ] Logging in with existing credentials redirects to the profile editor with the most recent draft.
- [ ] Modal is fully keyboard-accessible (Tab order, Escape to close, focus trap).
- [ ] Modal respects the dark palette and role colour coding (brand red CTAs).

### Verification
```bash
pnpm test:e2e signup-modal.spec.ts
# Full path: anonymous → planner complete → sign up → editor
```

---

# PHASE 2 — BRAND PRODUCT SURFACE

---

## SPEC-009 — Product Profile Editor

### Summary
Build the authenticated editor at `/brand/product/:id/edit` with two-pane layout, collapsible sections, auto-save, and image upload.

### Detailed Design

**File:** `app/brand/product/[id]/edit/page.tsx`

**Layout:**
- Left sidebar (260px): section navigation list, green dot indicators per section, profile completeness percentage bar at bottom.
- Centre (flexible): scrollable editor with collapsible sections.

**Profile header (sticky):**
- Product images: 1 large main slot (180×180) + 3 thumbnail slots. Click to upload from device. Live preview on selection. Uploads go to Cloudflare R2 via a signed URL endpoint.
- Inline editable product name (Playfair Display, large, contenteditable).
- Inline editable tagline.
- Price input (DM Mono, amber).
- Buy link input.
- Category + certification badges.

**Collapsible sections** (7 total):
1. Brand story & product description
2. Key selling points (5 numbered inputs, 120 char limit each — enforce with live character count)
3. Target audience (age range, gender, skin concerns chips, lifestyle chips, price sensitivity, commission rate)
4. Compliance & certifications (certification chips + regulatory notes — these notes are internal, never rendered on public page)
5. Where to buy (primary shop link + Amazon + TikTok Shop + other channels one per line)
6. Founder profile (name, title, 200-char bio, LinkedIn/website)
7. Visibility settings (3 radio options: Public, Registered creators only (default), By invitation only)

**Auto-save:** Debounce 800ms after any input change. PATCH to `/api/brands/:id/products/:pid`. Toast: "Changes saved automatically." Never block UI.

**Nav actions:**
- Visibility pill showing current setting with colour-coded dot.
- "Preview live page →" opens the published profile view in a new tab.
- "Publish profile" sets status to `approved` (actually `pending` for MVP — manager review comes in SPEC-029).

**Image upload flow:**
- POST `/api/brands/upload` returns a signed R2 URL.
- Client uploads directly to R2.
- Response URL stored on the product record.
- Enforce max 5MB, JPG/PNG/WebP only.

### Acceptance Criteria
- [ ] Editor pre-fills from the planner data when navigating from sign-up.
- [ ] Auto-save debounces correctly (no save on every keystroke).
- [ ] Uploading an image saves to R2 and displays the thumbnail.
- [ ] Completeness bar updates as required fields are filled.
- [ ] Only the brand owner can edit (RLS enforced).
- [ ] "Preview live page" opens `/product/:slug` in a new tab, even when unpublished (owner-only preview).

### Verification
```bash
pnpm test:e2e product-editor.spec.ts
```

---

## SPEC-010 — Live Published Product Profile

### Summary
Build the public-facing product page at `/product/:slug` with image carousel, content blocks, and the TikTok-style right-edge interaction bar.

### Detailed Design

**File:** `app/(public)/product/[slug]/page.tsx`

**SSR rendering** for SEO. Visibility rules applied server-side before rendering.

**Image carousel:**
- Full-viewport width, 70vh tall.
- Auto-advance every 5s.
- Manual prev/next buttons.
- Dot indicators.
- Keyboard arrow support.

**Product content** (max-width 720px, centred below carousel):
- Category + certification badges
- Product title (Playfair Display)
- Tagline
- Price + creator commission pill (only shown to registered creators) + "Buy now" button
- Key selling points as numbered cards
- Full product description
- Target audience grid (age, price tier, skin concerns chips)
- Founder quote card with avatar
- Where to buy links (3 channels max on public view)

**TikTok-style interaction bar** (fixed to right edge, vertically centred):
Five buttons stacked. Each has an icon circle, count, label below.

1. **❤️ Like** — toggle increments/decrements with animation; active state turns red
2. **💬 Comment** — opens right-slide panel (340px wide), textarea at bottom, Enter posts
3. **🛍️ I want to buy it** — increments count, redirects to buy link after 800ms, turns green
4. **📣 I want to promote it** — opens floating panel, captures handle/social link/niche, fires `POST /api/products/:id/promote-intent`, count is **brand-visible only** (hidden publicly)
5. **💌 Private DM** — subscription-gated, non-subscribers see upgrade tooltip, ✦ badge indicates premium

**Count visibility rules:**
- Like count: public
- Comment count: public
- Buy intent count: public
- Promote count: brand-only (hidden on public DOM)
- DM: no count

**Comment identity:** Default anonymous (category badge only: "Skincare Creator"). Per-comment opt-in to show display name via checkbox.

**Edit controls** (shown when logged in as the brand owner):
- Floating "Edit profile" button in nav
- Visibility tag next to it

**API endpoints required:**
- `GET /api/products/:id/public` (visibility-filtered)
- `POST /api/products/:id/like`
- `POST /api/products/:id/comments`
- `POST /api/products/:id/buy-intent`
- `POST /api/products/:id/promote-intent`
- `POST /api/products/:id/dm` (Pro only)

All writes hit Supabase Realtime so other viewers see live count updates.

### Acceptance Criteria
- [ ] Page loads at `/product/:slug` with SSR rendering of all public-visible content.
- [ ] Visibility filtering: a "Registered creators only" product returns 404 for anonymous visitors, 200 for registered creators, 200 for manager, 200 for brand owner.
- [ ] All 5 interaction buttons work.
- [ ] Like count updates in real-time when two browsers view the page.
- [ ] Promote count is NOT in the public DOM (inspect HTML to verify).
- [ ] DM button shows upgrade tooltip for non-Pro users.
- [ ] Comment identity: default badge-only; opt-in reveals display name.

### Verification
```bash
pnpm test:e2e product-page.spec.ts
pnpm test:integration realtime-counts.spec.ts
```

---

## SPEC-011 — AI Product Chatbot

### Summary
Build the floating chatbot on the live product profile that answers scoped questions using the product's data.

### Detailed Design

**Component:** `<ProductChatbot />` — floating bottom-right on `/product/:slug`.

**UI:**
- Robot icon button labelled "Ask about this product"
- Click opens a 320×400 chat window
- Typing indicator when AI is responding
- Close button

**Behaviour:**
- System prompt is scoped strictly to the product profile content: ingredients, suitability, usage, price, commission rate, where to buy.
- Out-of-scope questions ("What's the weather?", "Tell me about other products") receive: "I can only answer questions about this product. For other products, browse the Bridgr pool."
- Every response must cite the specific profile field it drew from ("According to the key selling points: ...").
- If the profile lacks the requested info: "That detail isn't in this product's profile. Try asking the brand directly via the comment section."

**API:** `POST /api/products/:id/chatbot`
- Input: `{ question: string, conversationHistory: Message[] }`
- Fetches product profile from DB
- Constructs system prompt with full profile context
- Calls GPT-4o mini (cheaper, sufficient for this scope)
- Returns streaming response

**Rate limit:** 20 messages per session per product.

### Acceptance Criteria
- [ ] Chatbot answers in-scope questions accurately from product profile data.
- [ ] Out-of-scope questions get the standard redirect response.
- [ ] Streaming responses render token-by-token.
- [ ] All chatbot messages visually marked with ✦ + purple accent.
- [ ] Rate limit enforced.

### Verification
```bash
pnpm test:e2e product-chatbot.spec.ts
```

---

## SPEC-012 — Brand Dashboard

### Summary
Build `/brand/dashboard` with signals overview, product list, creator interest feed, and cycle status.

### Detailed Design

**File:** `app/brand/dashboard/page.tsx`

**Sections:**

1. **Cycle status banner** — current cycle name, stage, days remaining, next action required.

2. **Signals overview** (4-tile row):
   - Total likes this cycle (with trend vs last cycle)
   - Total comments
   - Buy intent signals
   - Promote interest signals (brand-only visibility)

3. **Products** — list of the brand's products with status pills, engagement counts, and "Edit" + "View live" actions.

4. **Creator interest feed** — reverse-chronological list of every creator who has liked, commented, or expressed promote interest on the brand's products. Each card shows:
   - Creator display name (if opted in) or category badge only
   - Creator standing tier (Recognised / Active / New) — no numeric score
   - Interaction type + timestamp
   - Creator's comment if any
   - "View creator →" (if creator visibility permits)

5. **AI audit summary** — for each product, a "View intelligence report →" link that opens the full audit (brand-only). If audit has not yet run, show "AI audit runs on {date}".

6. **Shortcuts row** — "Browse creators", "Apply for event slot", "Export intelligence PDF".

**Empty states:**
- No products yet: "Publish your first product to start receiving creator signals."
- No engagement yet: "Creator feedback appears as soon as the pool opens to your category. Here are 3 ways to make your listing stand out." + 3 specific tips.

### Acceptance Criteria
- [ ] Dashboard loads < 1s for a brand with 10 products and 500 engagement events.
- [ ] All counts are correct per DB queries.
- [ ] Creator tier is shown as label only — no numeric score visible in DOM.
- [ ] Promote interest signals are shown here but NOT on the public product page.
- [ ] AI audit link opens only for the brand owner; manager sees it too; creators see a 404.

### Verification
```bash
pnpm test:e2e brand-dashboard.spec.ts
```

---

## SPEC-013 — Creator Discovery Browser (Brand-Facing)

### Summary
Build `/brand/creators` where brands search and filter creators using demographic and niche filters plus an AI chatbot that returns inline creator profile previews.

### Detailed Design

**File:** `app/brand/creators/page.tsx`

**Layout:**
- Left sidebar: filters (categories, follower range, location, skin concerns, content style, availability).
- Main area: creator cards grid (3 per row desktop, 1 mobile).
- Right sidebar: AI chatbot "Find creators for..."

**Creator cards show:**
- Avatar + display name (if visibility permits)
- Categories
- Follower count range (never exact — per creator visibility level)
- Tier badge (Recognised / Active / New)
- Platform icons
- "View profile" button

**Filters apply visibility rules server-side** — a creator with "Selective" visibility appears only if the brand has had an engagement.

**AI chatbot:**
- Accepts natural language: "UK creators with sensitive skin audience and TikTok-first content"
- Returns 5 inline creator preview cards with "Why this match" rationale
- Brand can then click through to the full profile

**API:** `GET /api/brands/:id/creators` with filter params.

### Acceptance Criteria
- [ ] Filters return correct results.
- [ ] Visibility rules applied: Private creators never appear; Selective appears only for qualifying brands.
- [ ] Follower counts shown as ranges (never exact) per creator visibility setting.
- [ ] AI chatbot returns real matches with rationale.
- [ ] No numeric creator scores visible in DOM.

### Verification
```bash
pnpm test:e2e creator-discovery.spec.ts
pnpm test:integration creator-visibility.spec.ts
```

---

# PHASE 3 — CREATOR JOURNEY

---

## SPEC-014 — Creator Planner (5-Step)

### Summary
Mirror the brand planner structure for creators at `/creator/apply`. Five steps that build the creator profile with AI-assisted positioning recommendations.

### Detailed Design

Same three-pane pattern as SPEC-006. Reuse `<DualHandleSlider />`, `<TagInput />`, etc.

**Step 1 — Identity:** Display name, bio (200 char), location, primary language, availability status.
**Step 2 — Platforms:** For each (TikTok, Instagram, YouTube, Twitter/X, Substack): handle, URL, follower range (dropdown, never exact), engagement rate (self-reported with "we'll verify"), posting frequency.
**Step 3 — Niche + audience:** Categories (max 3), content style tags, audience age range (dual slider), audience gender mix, top audience countries.
**Step 4 — Brand fit:** Brands previously worked with (optional), content types you produce (UGC / review / tutorial / lifestyle), commission expectations.
**Step 5 — Portfolio + goals:** 3 featured content URLs (auto-fetches thumbnails), 6-month goals, what you need from the platform.

**Right panel sections:**
- 01 Profile snapshot
- 02 Platform presence
- 03 Niche positioning
- 04 Brand fit score
- 05 Growth opportunity areas (AI-generated)

**Acceptance Criteria**
- [ ] Creator completes all 5 steps.
- [ ] Right panel accumulates.
- [ ] Featured content URLs auto-fetch OpenGraph thumbnails.
- [ ] Sign-up modal at end creates creator account and seeds profile data.

### Verification
```bash
pnpm test:e2e creator-planner.spec.ts
```

---

## SPEC-015 — Creator Profile Editor

### Summary
Build `/creator/profile/edit` — the post-sign-up editor with similar structure to the brand editor but creator-specific sections.

### Detailed Design

**Sections:**
1. Identity (name, avatar, bio, location)
2. Platform links (add/remove, up to 8)
3. Featured content (3 URLs with auto-preview)
4. Categories (max 3) + content style tags
5. Audience snapshot
6. Availability + rates
7. Visibility settings (4 levels per master spec Section 6)

**Auto-save** behaviour identical to SPEC-009.

### Acceptance Criteria
- [ ] Editor pre-fills from planner data.
- [ ] Changing visibility propagates immediately (test: switch to Private, verify brand's creator discovery no longer shows the creator).

### Verification
```bash
pnpm test:e2e creator-editor.spec.ts
```

---

## SPEC-016 — Published Creator Profile

### Summary
Build `/creator/:slug` — the public creator page with platform credit badge, featured content, interaction history, and deal track record.

### Detailed Design

**Components:**
- Header with avatar, display name (if visibility permits), categories, tier badge
- Featured content grid (3 cards with OpenGraph previews)
- Platform presence summary (icons + ranges)
- Contribution stats: reviews posted, products engaged with, average comment depth
- Deal track record (brand-only visible — count + anonymised summaries)
- "Request collaboration" button (opens promote-intent flow if not already triggered)

**Visibility filtering** per creator's level — server-side.

### Acceptance Criteria
- [ ] Page respects all 4 creator visibility levels.
- [ ] Brands in a creator's Selective list can see full profile; others see partial.
- [ ] Deal track record never exposes specific brand names to other brands unless creator opts in.

### Verification
```bash
pnpm test:e2e creator-profile.spec.ts
```

---

## SPEC-017 — Product Pool Browser (Creator-Facing)

### Summary
Build `/creator/products` — the creator's discovery browser with concern-led filters, swipeable mobile stack, and quick-reaction buttons.

### Detailed Design

**Desktop:** Filter sidebar + grid of product cards.
**Mobile:** Swipeable card stack (Tinder-style). Swipe right = like, swipe left = skip, swipe up = view full profile.

**Filters:**
- Skin concerns
- Price range
- Commission rate
- Certifications
- Sub-category
- "New this week"

**Card shows:** Hero image, product name, tagline, price, commission pill, certifications.

**Quick actions on card:** Like, Score (1–5), Comment (opens sheet), Save.

### Acceptance Criteria
- [ ] Pool lists only products the creator can see (visibility rules).
- [ ] Mobile swipe gestures work smoothly at 60fps.
- [ ] Filters return correct results.
- [ ] Liking from the pool updates the brand's signals dashboard in real-time.

### Verification
```bash
pnpm test:e2e product-pool.spec.ts
```

---

## SPEC-018 — Creator Dashboard + Standing

### Summary
Build `/creator/dashboard` with upcoming events, active deals, contribution summary, and standing tier (no numeric score).

### Detailed Design

**Sections:**
1. **Standing tier card** — "Recognised" / "Active" / "New" with plain-English interpretation ("You're in the top contributing creators this cycle") and trend arrow. No numeric score.
2. **Active deals** — list of in-flight deals with status + next action.
3. **Pool activity** — products you've engaged with, your comment, your score.
4. **Event invitations** — pending/accepted invitations.
5. **Earnings** — total commission earned, pending payouts, historical.
6. **"How to move up a tier"** — 3 specific recommendations based on recent activity (AI-generated).

### Acceptance Criteria
- [ ] Tier is correctly computed from current cycle scores.
- [ ] No numeric score visible anywhere in DOM (search HTML for numeric score patterns to verify).
- [ ] Earnings match `affiliate_events` sum.
- [ ] Tier-movement recommendations are AI-generated and contextual.

### Verification
```bash
pnpm test:e2e creator-dashboard.spec.ts
pnpm test:integration standing-computation.spec.ts
```

---

# PHASE 4 — CYCLE + EVENT ENGINE

---

## SPEC-019 — Cycle Management

### Summary
Build the cycle state machine. Create a new cycle monthly. Transition through 7 stages: submission → audit → feedback → decision → top10 → event → results.

### Detailed Design

**Cron job** (Inngest): 1st of every month creates a new `cycles` row with stage `submission` and stage_dates populated per a config template.

**Stage transitions:**
- `submission` (days 1–7): brands submit products
- `audit` (days 8–10): AI audits run
- `feedback` (days 11–20): creators browse and react
- `decision` (days 21–23): brands choose Trial or Featured Launch
- `top10` (day 24): managers publish Top 10
- `event` (day 28): in-person event
- `results` (days 29–30): post-event analytics

**API:**
- `GET /api/cycles/current` — returns current cycle + stage + days remaining
- `POST /api/cycles/:id/advance` (manager only) — force-advance to next stage

**UI components:**
- Cycle banner (shown on dashboards): stage indicator + countdown.
- Cycle timeline component (full view at `/cycles/:id`).

### Acceptance Criteria
- [ ] Cron creates a new cycle on schedule.
- [ ] Stage transitions respect the date config.
- [ ] Manager can force-advance (logged in `manager_actions`).
- [ ] All dashboards reflect current stage.

### Verification
```bash
pnpm test:integration cycle-state.spec.ts
```

---

## SPEC-020 — AI Audit Engine (Inngest Jobs)

### Summary
Background job that runs the full AI audit on every approved product at the start of the `audit` stage.

### Detailed Design

**Inngest function:** `audit-products-on-cycle-start`
- Trigger: cycle stage changes to `audit`
- For each approved product in the cycle: enqueue `run-product-audit`

**`run-product-audit`:**
1. Fetch product full profile from DB.
2. Perplexity: fetch competitor pricing, market position data, keyword trends, creator sentiment in category.
3. GPT-4o: synthesise into structured `ai_audits` row with: `market_score`, `market_value_gbp`, `growth_rate_pct`, `competitor_data` (JSON), `keyword_opportunities` (JSON), `creator_fit_by_subcategory` (JSON), `recommendations` (array).
4. Notify brand via email (Resend): "Your intelligence report is ready."

**Retry logic:** 3 retries with exponential backoff. After final failure, flag for manager review.

### Acceptance Criteria
- [ ] All 50 test products audit successfully.
- [ ] Average audit duration < 90s per product.
- [ ] Retries trigger on API failures.
- [ ] Brand receives email notification with link to the report.
- [ ] Manager sees all audits in admin queue.

### Verification
```bash
pnpm test:integration ai-audit.spec.ts
# Inngest dev server: pnpm inngest dev
```

---

## SPEC-021 — Scoring Engine

### Summary
Compute product scores (AI + engagement + composite) and creator scores (contribution + relevance + composite) per cycle. Store with trend data.

### Detailed Design

**Inngest functions:**

**`compute-product-scores`** (runs daily during `feedback` stage, once at start of `decision` stage):
- For each product in cycle:
  - `ai_score` from latest `ai_audits` row (already 0–100)
  - `engagement_score` computed from reactions:
    - Likes × 1
    - Comments × 3 (weighted higher for depth — 5 for comments > 50 chars)
    - Buy intents × 5
    - Promote intents × 8
    - Divided by reach normalisation factor
  - `composite_score` = 0.4 × ai_score + 0.6 × engagement_score
- Upsert `product_cycle_scores` row.

**`compute-creator-scores`** (same schedule):
- `contribution_score`:
  - Number of products engaged with (capped at 20)
  - Average comment depth (char count, sentiment coherence from GPT-4o)
  - Score quality (variance from peer average — low variance = not just clicking 5 stars everywhere)
- `relevance_score`:
  - Overlap between creator categories and engaged product categories
  - Audience-match with product target demographics
- `composite_score` = 0.5 × contribution_score + 0.5 × relevance_score
- `tier` assigned: top 20% = Recognised, next 50% = Active, rest = New

**Manager override:** `POST /api/scores/override` with required `reason` field. Logged in `score_overrides`.

**Immutable once locked:** After `top10` publish, scores are locked (`locked_at` set). Override blocked.

### Acceptance Criteria
- [ ] Scores recompute daily during feedback stage.
- [ ] Manual override works, logs reason, reflects in UI.
- [ ] After lock, override returns 409.
- [ ] Tier boundaries correct.
- [ ] No creator or brand can see raw scores in any UI.

### Verification
```bash
pnpm test:integration scoring-engine.spec.ts
```

---

## SPEC-022 — Top 10 Publish System

### Summary
Manager-facing Top 10 builder with the 2-position reorder cap. Publish is irreversible and fires simultaneous notifications.

### Detailed Design

**File:** `app/admin/cycles/[id]/top10/page.tsx`

**UI:**
- Split view: Top 10 Products (left) + Top 10 Creators (right).
- Each list shows rank + composite score (manager-only view), with drag-to-reorder.
- Reorder constraint: cannot move an item more than 2 positions from its computed rank. Enforce in UI + server.
- "Publish Top 10" button — opens confirmation modal warning that publish is irreversible.

**Publish action:**
1. Lock scores.
2. Fire simultaneous notifications:
   - Featured brands: "You're in the Top 10 for this cycle."
   - Featured creators: "You're in the Top 10 for this cycle."
   - All event attendees: "Top 10 is live — view the line-up."
3. Update `product_cycle_scores.top10_featured` and `creator_cycle_scores.top10_featured`.
4. Log in `manager_actions`.

### Acceptance Criteria
- [ ] Reorder beyond 2 positions rejected with clear error.
- [ ] Publish button double-confirms.
- [ ] All notifications fire within 10 seconds.
- [ ] Cannot re-publish same cycle.
- [ ] Public Top 10 page renders at `/cycles/:id/top10`.

### Verification
```bash
pnpm test:e2e top10-publish.spec.ts
pnpm test:integration top10-notifications.spec.ts
```

---

## SPEC-023 — Event Night Mobile Views

### Summary
Mobile-first views for attendees at the physical event, for both brands and creators.

### Detailed Design

**Brand view** (`/brand/event/night`):
- Large clock + stage name.
- List of matched creators attending tonight — each card shows display name, avatar, categories, recent interaction summary ("Left detailed comment on your Vitamin C serum 3 days ago").
- Each card has "Start deal →" which opens the deal form.

**Creator view** (`/creator/event/night`):
- List of brands attending tonight — each card shows product name, the creator's own comment on that product ("Why I was interested"), and the brand's commission rate.
- "Interested" button on each — fires an instant push to that brand's attendee.

**Deal form (brand side):**
- Creator (pre-filled)
- Commission rate (slider, defaults to brand's product commission)
- Content commitment (quantity + platforms + deadlines)
- Confirm → creates `deals` row, sends push + email to both parties.

**Push notifications:** Use web push API. Fallback to email.

### Acceptance Criteria
- [ ] Mobile layout at 375px fully functional, landscape and portrait.
- [ ] "Interested" push arrives on brand device in < 3s.
- [ ] Deal confirmation creates `deals` row and unlocks messaging between parties.
- [ ] Event-night view accessible only to checked-in attendees.

### Verification
```bash
pnpm test:e2e event-night.spec.ts
```

---

## SPEC-024 — Deal Management

### Summary
Deal lifecycle: create → confirm → content upload → rate → complete. Dispute flow included.

### Detailed Design

**File:** `app/brand/deals/page.tsx` + `app/creator/deals/page.tsx`

**Deal states:** pending → active → completed / disputed.

**Pages:**
- Deal detail page with timeline, content commitments, deliverables, affiliate link (auto-generated short code), messages thread.
- Deliverable checklist with URL submission.
- Rate content (both sides rate the deal outcome — used for future scoring).

**Dispute flow:**
- Either party can raise a dispute via form: reason code + description + evidence.
- Manager notified immediately.
- Deal frozen until resolved.

**API:**
- `POST /api/deals`
- `POST /api/deals/:id/confirm`
- `POST /api/deals/:id/content`
- `PATCH /api/deals/:id/content/:cid/rate`
- `POST /api/deals/:id/dispute`

### Acceptance Criteria
- [ ] Deal created on event night confirms correctly.
- [ ] Both parties see the deal in their dashboards.
- [ ] Content submission locks when deliverable marked complete.
- [ ] Dispute freezes the deal and notifies manager.

### Verification
```bash
pnpm test:e2e deal-flow.spec.ts
```

---

# PHASE 5 — COMMERCE

---

## SPEC-025 — First-Party Affiliate Tracking

### Summary
Custom affiliate tracking — no third-party dependency. Short-code redirects with click + conversion tracking.

### Detailed Design

**Generate unique short codes** per deal: `bridgr.co/r/a1b2c3`.

**Endpoint:** `GET /r/:code`
- Look up deal.
- Record click event (`affiliate_events` row, type: click).
- Set first-party cookie (90-day window) with deal ID.
- 302 redirect to brand's buy link with UTM params.

**Conversion webhook:** Brand integrates a pixel or webhook when a sale occurs. `POST /api/affiliate/conversion` with `{ deal_code, revenue_gbp, order_id }`.
- Verify signature.
- Write `affiliate_events` row, type: conversion.
- Compute commission = revenue × deal.commission_rate.
- Queue Stripe payout (SPEC-026).

### Acceptance Criteria
- [ ] Clicking `/r/:code` redirects in < 150ms.
- [ ] Click and conversion events recorded accurately.
- [ ] Commission computation matches deal rate.
- [ ] Dashboard shows live affiliate stats.

### Verification
```bash
pnpm test:integration affiliate.spec.ts
```

---

## SPEC-026 — Stripe Connect Payouts

### Summary
Creator payouts via Stripe Connect (UK). Platform fee deducted.

### Detailed Design

**Onboarding:**
- Creator dashboard: "Connect Stripe to receive payouts" → Stripe Connect onboarding flow.
- Store `stripe_account_id` on creator record.

**Payout cycle:**
- Weekly Inngest job `process-creator-payouts`.
- For each creator with pending commissions > £25 threshold:
  - Compute total commission owed.
  - Deduct platform fee (10% for MVP, configurable).
  - Create Stripe transfer to creator's connected account.
  - Update `affiliate_events` with payout reference.

**Creator UI:**
- Dashboard earnings section shows: pending / in-transit / paid out.
- Full payout history with PDF receipts.

### Acceptance Criteria
- [ ] Creator can connect Stripe account.
- [ ] Weekly payout runs on schedule.
- [ ] Platform fee correctly deducted.
- [ ] Failed transfers retry and notify creator.
- [ ] PDF receipts downloadable.

### Verification
```bash
pnpm test:integration stripe-payouts.spec.ts
```

---

## SPEC-027 — Messaging System (Deal-Gated)

### Summary
In-app messaging that only unlocks when a deal, match, or interest signal exists between two parties.

### Detailed Design

**Inbox:** `/brand/messages` and `/creator/messages`.

**Conversation list:** one thread per deal or match. Shows last message preview + timestamp + unread count.

**Thread view:** chronological messages, textarea at bottom, Enter to send. File attachments (R2 upload).

**Gate enforcement (API):**
- `POST /api/messages` checks: deal exists between users, OR match exists, OR promote-intent within last 30 days.
- If none: 403.

**Cold-contact prevention:**
- Brands cannot initiate. Only the first unlock (deal / match / interest) creates a thread.
- Creators can also initiate if promote-intent fired (they get one message to the brand).

**Moderation:**
- Every message flagged for abusive content by GPT-4o mini.
- Flagged messages go to manager queue.
- Users can flag manually.

**Pro DM (separate feature):** Subscription-gated on product profile page. Separate schema (`dm_threads` table). Distinct from deal-gated messaging.

### Acceptance Criteria
- [ ] Cold message from brand to random creator returns 403.
- [ ] Deal confirmation unlocks messaging for both parties.
- [ ] Auto-moderation flags test-case abusive messages.
- [ ] Managers see all flagged messages in admin queue.

### Verification
```bash
pnpm test:e2e messaging.spec.ts
pnpm test:integration messaging-gate.spec.ts
```

---

# PHASE 6 — MANAGER DASHBOARD

---

## SPEC-028 — Manager Dashboard Shell

### Summary
Build `/admin` with navigation shell, cycle overview, and queue summary.

### Detailed Design

**File:** `app/admin/dashboard/page.tsx`

**Sections:**
- Active cycle banner with all 7 stage indicators.
- Queue summary tiles: Pending applications (brands + creators), Products awaiting approval, Audits pending review, Disputes open.
- Revenue summary: MRR from Pro subs, platform fee collected.
- Recent activity feed: brand sign-ups, deals confirmed, flags raised.

**Nav:** left sidebar with Applications, Scoring, Events, Revenue, Compliance, Analytics, Users.

**Manager-only styling:** amber accents on any manager-only data element.

### Acceptance Criteria
- [ ] Dashboard accessible only to users with role = manager.
- [ ] All tiles show live counts.
- [ ] Non-manager gets 404 (not 403 — admin routes should be invisible).

### Verification
```bash
pnpm test:e2e admin-dashboard.spec.ts
```

---

## SPEC-029 — Applications Queue

### Summary
Approve or reject brand and creator applications with reason codes.

### Detailed Design

**File:** `app/admin/applications/page.tsx`

**Tabs:** Brands pending / Creators pending / Products pending.

**Card view per applicant:**
- Full profile preview
- Submitted assets
- Risk flags (auto-computed: missing compliance, low-quality images, incomplete bio)
- Approve / Reject / Request info actions
- Reject requires reason code selection: incomplete profile / off-category / compliance missing / low quality / other + comment.

**Approval effects:**
- Brand: can now submit to cycles.
- Creator: appears in product pool + discovery browser.
- Product: moves to cycle pool.

### Acceptance Criteria
- [ ] All rejections include reason code + note.
- [ ] Approval triggers email notification to applicant.
- [ ] Rejection triggers email with reason.
- [ ] Bulk actions available for managers (approve 10 at once).

### Verification
```bash
pnpm test:e2e applications-queue.spec.ts
```

---

## SPEC-030 — Scoring Oversight + Override Console

### Summary
Full scoring transparency for managers. Review computed scores, apply overrides with reason, audit trail.

### Detailed Design

**File:** `app/admin/scoring/page.tsx`

**Tabs:** Products / Creators.

**Per item:**
- All score components visible.
- Trend vs prior cycle.
- "Override" button opens form: new score + required reason (min 50 chars).
- Override history visible for each item.

**Audit trail:** separate `/admin/audit` page shows every override, approval, rejection, publish — immutable log.

### Acceptance Criteria
- [ ] Managers can override any score with reason.
- [ ] All overrides logged in `manager_actions` + `score_overrides`.
- [ ] Override blocked after `top10` publish (cycle locked).
- [ ] Audit trail immutable (attempts to update a log row fail).

### Verification
```bash
pnpm test:e2e scoring-override.spec.ts
```

---

## SPEC-031 — Disputes Management

### Summary
Manager queue for deal disputes. Resolution flow with evidence review.

### Detailed Design

**File:** `app/admin/disputes/page.tsx`

**Per dispute:**
- Deal context: both parties, product, commission, timeline.
- Both sides' statements + evidence (attachments).
- Messages thread between the two parties.
- Resolution actions: side with brand / side with creator / split / no action.
- Resolution requires note + notifies both parties.

### Acceptance Criteria
- [ ] All open disputes visible in queue.
- [ ] Resolution unfreezes the deal with appropriate outcome applied.
- [ ] Both parties notified of resolution with the manager's note.

### Verification
```bash
pnpm test:e2e disputes.spec.ts
```

---

# PHASE 7 — POLISH

---

## SPEC-032 — Transactional Email (Resend + React Email)

### Summary
All transactional emails: account verification, cycle notifications, deal confirmations, payout receipts, dispute updates.

### Detailed Design

**Directory:** `apps/web/emails/`

**Templates** (React Email):
1. Welcome (brand)
2. Welcome (creator)
3. Product approved
4. Product rejected
5. Intelligence report ready
6. Cycle feedback stage opens
7. You're in Top 10 (brand)
8. You're in Top 10 (creator)
9. Deal confirmed
10. Payout processed
11. Dispute raised (to manager)
12. Dispute resolved (to parties)

**Each email must:**
- Use Bridgr dark palette but with safer cream background for email (dark email bodies fail in many clients).
- Include unsubscribe link (except for legally-required transactional).
- Include a clear CTA button.
- Plain-text alternative auto-generated.

**API:** `lib/email/send.ts` — wraps Resend with template selection + data interpolation.

### Acceptance Criteria
- [ ] All 12 templates render correctly in Gmail, Outlook, Apple Mail.
- [ ] Plain-text versions work.
- [ ] Test send endpoint available for managers.

### Verification
```bash
pnpm test:integration emails.spec.ts
pnpm email:preview # React Email preview server
```

---

## SPEC-033 — PostHog Analytics + Funnels

### Summary
Instrument every critical event. Build conversion funnels. Session replay for the planner.

### Detailed Design

**Events to track:**
- `planner_step_complete` (step 1-5)
- `signup_modal_shown`
- `signup_success`
- `product_published`
- `product_liked` (first-time and repeat)
- `promote_intent_fired`
- `deal_confirmed`
- `affiliate_conversion`

**Funnels to pre-build:**
- Landing → Planner start → Step 5 complete → Sign-up → Product published
- Creator sign-up → First product engagement → Deal confirmed → Payout received

**Session replay:** enabled on `/planner/*` only (highest-value UX to observe).

**Feature flags:** `pro_dm_enabled`, `chinese_sourcing_visible`, `event_rsvp_enabled`.

### Acceptance Criteria
- [ ] All 8 events fire correctly in PostHog.
- [ ] Funnels render in PostHog dashboard.
- [ ] Session replay captures planner interactions.
- [ ] Feature flags toggle UI visibility in real-time.

### Verification
```bash
pnpm test:integration analytics.spec.ts
```

---

## SPEC-034 — PDF Intelligence Report Export

### Summary
Brand can export the completed AI intelligence report as a designed PDF.

### Detailed Design

**API:** `GET /api/brands/:id/products/:pid/report.pdf`
- Uses Puppeteer in an Inngest job.
- Renders a dedicated print template at `/print/report/:id`.
- Uploads to R2.
- Returns signed URL.

**Template design:**
- Bridgr branding on cover
- All 8 profile sections reproduced
- AI audit results included
- Live competitor data
- Creator pool preview
- Recommendations section
- Dark palette but optimised for print (tested on A4).

### Acceptance Criteria
- [ ] PDF generates in < 15s.
- [ ] All 8 sections present.
- [ ] Print quality is legible at A4.
- [ ] Links (external) are clickable in PDF.
- [ ] Manager-only data absent.

### Verification
```bash
pnpm test:integration pdf-export.spec.ts
```

---

# 6. Cross-Cutting Requirements

These apply to every spec, not as their own specs.

## 6.1 Accessibility
- WCAG 2.1 AA minimum.
- All interactive elements keyboard-accessible.
- ARIA labels on icon-only buttons.
- Focus rings visible on all focusable elements.
- Colour contrast ≥ 4.5:1 for body text, 3:1 for large text.
- Run `axe` in CI on every PR.

## 6.2 Performance
- Lighthouse performance ≥ 85 on every public page.
- Largest Contentful Paint < 2.5s on 4G.
- Database queries: no N+1. Use Supabase RPC or joins.
- Images: Next.js Image component everywhere, WebP default.

## 6.3 Observability
- Sentry for error tracking.
- PostHog for product analytics.
- Supabase dashboard for DB metrics.
- Inngest dashboard for job monitoring.
- Daily summary email to founders with: new sign-ups, products published, deals confirmed, revenue, errors.

## 6.4 Security
- All user input validated with Zod before DB writes.
- CSRF protection on all non-GET routes (next-safe-action or equivalent).
- Signed URLs for all R2 uploads.
- Webhook signature verification (Clerk, Stripe).
- Rate limiting on all public API endpoints.
- No secrets in client bundles.

## 6.5 Copy + Tone
- Plus Jakarta Sans everywhere except specified exceptions.
- No em dashes. Use commas, full stops, or colons.
- No buzzwords: "revolutionary", "seamless", "disruptive", "game-changing", "best-in-class" — all banned.
- Every error message gives a next action, not just "something went wrong".
- Every empty state is either helpful or positive — never blank.

## 6.6 AI Content Labelling
- Every AI-generated value has the ✦ prefix and purple accent.
- Tooltip: "How is this calculated?" with plain-English explanation.
- Never reveal model name, weights, or prompt engineering details.

---

# 7. Definition of Done (Per Spec)

A spec is done when **all** of the following are true:

- [ ] Feature branch merged to `main` via PR.
- [ ] PR description references the SPEC-ID.
- [ ] All acceptance criteria checked off.
- [ ] Verification commands run clean.
- [ ] No TypeScript errors (strict mode).
- [ ] No ESLint errors.
- [ ] Unit tests added where logic is non-trivial.
- [ ] E2E test added for user-facing flows.
- [ ] RLS tests pass (if data access changes).
- [ ] Lighthouse check (if UI change).
- [ ] Designer reviewed visual output (if UI change).
- [ ] Docs updated (`/docs/` if public surface, `README.md` if new env var).
- [ ] Spec file moved to `/specs/archive/` with link to merged PR.

---

# 8. Running Order Summary

```
Phase 0  SPEC-001 ─ SPEC-002 ─ SPEC-003 ─ SPEC-004
Phase 1  SPEC-005 ─ SPEC-006 ─ SPEC-007 ─ SPEC-008
Phase 2  SPEC-009 ─ SPEC-010 ─ SPEC-011 ─ SPEC-012 ─ SPEC-013
Phase 3  SPEC-014 ─ SPEC-015 ─ SPEC-016 ─ SPEC-017 ─ SPEC-018
Phase 4  SPEC-019 ─ SPEC-020 ─ SPEC-021 ─ SPEC-022 ─ SPEC-023 ─ SPEC-024
Phase 5  SPEC-025 ─ SPEC-026 ─ SPEC-027
Phase 6  SPEC-028 ─ SPEC-029 ─ SPEC-030 ─ SPEC-031
Phase 7  SPEC-032 ─ SPEC-033 ─ SPEC-034
```

**Parallel-safe pairs** (can be worked in parallel if team capacity allows):
- SPEC-010 + SPEC-011 (after SPEC-009)
- SPEC-015 + SPEC-016 (after SPEC-014)
- SPEC-029 + SPEC-030 + SPEC-031 (after SPEC-028)
- SPEC-032 + SPEC-033 + SPEC-034 (any time after SPEC-004)

**Never parallelise:**
- Anything in Phase 0.
- SPEC-020 before SPEC-019.
- SPEC-022 before SPEC-021.

---

# 9. First Action for Claude Code

Start with SPEC-001. Do not read ahead past SPEC-002 until SPEC-001 is merged. Each spec includes everything needed to complete it in isolation.

When you complete a spec:
1. Post a summary comment in the PR listing which acceptance criteria passed.
2. Flag any ambiguities discovered during implementation for the next spec.
3. Update `/specs/STATUS.md` with the completion date.
4. Move on to the next spec in the running order.

If at any point a spec's acceptance criteria cannot be met with the information given, stop and ask. Do not invent scope. Do not skip criteria.

---

*End of SDD. Build the system.*
