# ADR 003: RLS as the primary enforcement layer for visibility

**Status:** Accepted
**Date:** 2026-04-22
**Decision owner:** Founding team

---

## Context

Visibility is the core trust primitive of Bridgr. Brands and creators each have four visibility levels (Open to all / Default / Selective / Private). The rules cross-cut every screen: a Private creator must not appear in any brand query, any API response, or any UI element. A brand's AI audit must be invisible to creators and to other brands. Manager-only data (numeric scores, competing audits, Private profiles) must be invisible to everyone except managers.

The failure mode here is not "a feature breaks." It is "a trust promise breaks silently." A bug that leaks a Private creator's profile to a brand is not a UX issue. It is an event that ends the platform.

Three implementation patterns exist:
1. **App-layer only.** Every route handler filters responses according to the requester's role.
2. **Postgres RLS only.** Every query is filtered server-side by the database.
3. **Defence in depth.** Both, with one as the source of truth.

---

## Decision

**Postgres RLS is the source of truth.** Every table has RLS enabled from migration 001 (already shipped). Policies are written in `/supabase/rls/` and tested in `tests/rls.test.ts`.

The app layer adds defence in depth:
- `lib/visibility/` mirrors the RLS rules as TypeScript helpers.
- Route handlers pre-filter queries so the UI renders correct empty states rather than raw 403s.
- Components never render data that the visibility helper marks as hidden.

The Supabase client always connects with the user's JWT. Manager operations use a separate service-role client, accessed only from server-side code, never exposed to the browser.

**When RLS and app-layer logic disagree, RLS wins.** App-layer logic is a convenience, not a gate.

---

## Consequences

**Positive**
- **Fails closed by default.** Any table without a policy returns zero rows to non-superuser connections. Adding a new table cannot accidentally leak data.
- **Defence in depth.** An app-layer bug (forgotten filter, wrong role check) cannot leak data because the DB will also refuse.
- **Single source of truth for audit.** When a brand asks "why can I see this creator", we answer by reading the RLS policy, not by tracing through middleware and route handlers.
- **Manager bypass is explicit.** Service role is the one escape hatch, clearly marked, never shipped to the client.
- **Tests are high-leverage.** `tests/rls.test.ts` runs every role × visibility × operation combination once. Thirty tests cover the entire visibility surface.

**Negative**
- **Performance cost.** Policies with joins (e.g. "creator is visible if the requesting brand has engaged") run on every query. Measured cost: 3-15ms per query at MVP scale. At 100K active creators this may hit 50-100ms for large scans. Mitigation: materialised views + indexes on engagement tables.
- **Debugging is harder.** When a query returns empty, it could be RLS, a missing row, or a bad filter. Mitigation: dev-mode banner that shows "N rows hidden by RLS" when the super-user count differs from the user count.
- **Service role is blast-radius concentrated.** One leaked service-role key bypasses everything. Mitigation: key lives in Vercel env vars only, never in client code, rotated on any suspected compromise, usage audited in `manager_actions`.
- **Policy complexity compounds.** Each new visibility requirement adds a policy. We cap this at four visibility levels per side and resist adding a fifth without a new ADR.

**Neutral**
- Managers always hit the DB with service-role JWT plus an explicit role check in the app layer. The RLS policy for managers is permissive but the app layer still logs every manager action to `manager_actions`.

---

## Visibility rules summary

Full detail lives in `/docs/rls-policies.md`. Summary for agent context:

| Entity | Who sees what |
|---|---|
| Creators | 4 levels: Open to all / Open to brands (default) / Selective (brands with prior engagement) / Private (managers only) |
| Brands | 4 levels: Open to all / Product only (default) / Selective (Recognised creators in category) / Private (managers only) |
| Products | 3 levels: Public / Registered creators only (default) / Invite only |
| AI audits | Brand owner + manager. Nobody else, ever. |
| Product cycle scores | Brand sees own scores (numeric). Manager sees all. Creators see nothing. |
| Creator cycle scores | Creator sees own tier (label only). Manager sees all numeric. Brands see nothing. |
| Messages | Sender and recipient only. Plus flagged messages visible to manager. |
| AI audit raw LLM output | Manager only. Not even the brand sees this. |
| Manager actions | Manager only. Immutable. |

---

## Alternatives considered

**App-layer only** (rejected)
- Pros: simpler to debug, no RLS performance cost, policies live in the same language as app code.
- Cons: one missed filter leaks data. Every new query handler is a potential leak vector. We would need a second audit system (query analyser or similar) to catch mistakes, which is the same complexity as RLS with worse guarantees.

**Per-view API endpoints with manual filtering** (rejected)
- Pros: each endpoint is simple and explicit.
- Cons: duplicate logic across endpoints, impossible to audit without reading every route, and the duplicate logic drifts over time. High-churn codebase, high leak risk.

**RLS only, no app-layer mirror** (rejected)
- Pros: zero duplication, single source of truth.
- Cons: raw 403 errors in the UI instead of helpful empty states. Users see cryptic failures when they expected a result-not-found experience. Worse UX for no security benefit.

---

## Revisit trigger

Revisit this ADR if:
- A single query consistently exceeds 100ms due to RLS policy evaluation at expected scale, and indexing does not resolve it.
- A visibility rule requires more than three joined tables to express (at that point, denormalise).
- A regulator requires attestation that visibility enforcement is independently auditable (RLS policies in SQL are auditable, but a third-party audit may force additional tooling).
- Supabase changes RLS semantics in a breaking way.

---

## References

- `bridgr-sdd.md` SPEC-004 (RLS policies implementation)
- `bridgr-master-spec.md` Section 6 (Visibility & Trust Architecture)
- `bridgr-domain.md` Section 7.1 (Visibility Enforcement)
- `bridgr-prd.md` NFR-6 (RLS enforcement requirement)
- `/supabase/rls/` (policy implementations, shipped in SPEC-004)
- `/docs/rls-policies.md` (plain-English policy reference, shipped in SPEC-004)
