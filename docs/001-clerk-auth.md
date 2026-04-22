# ADR 001: Clerk for auth, Supabase for data only

**Status:** Accepted
**Date:** 2026-04-22
**Decision owner:** Founding team

---

## Context

Bridgr needs authentication for three role types (brand, creator, manager) with distinct onboarding flows, role-based routing, email verification, password reset, and social login (Google at minimum, expand later). Supabase is already locked as the Postgres host and Realtime provider, so its bundled Supabase Auth is the default option.

The platform handles PII, payment onboarding (Stripe Connect), and acts as a trust layer between commercial parties. Auth UX is the first touchpoint. Friction here kills conversion from the planner.

Two requirements from the spec make the decision material:
1. The Brand Intelligence Planner converts anonymous users into accounts at Step 5. The sign-up modal must be fast, social-first, and near-zero friction.
2. The role (brand / creator / manager) must be immutable after creation (per domain doc Section 3.1). Manager role is assigned by DB directly, not self-signup.

---

## Decision

Use **Clerk** as the auth provider. Supabase is used for data only. Sync via signed webhooks:

- Clerk owns: sign-up, sign-in, social OAuth, email verification, password reset, session management, middleware route protection.
- Supabase owns: the `users` table with a `clerk_id` foreign key, RLS policies that resolve identity from `auth.jwt()->>'sub'`.
- Sync: Clerk webhook → `POST /api/webhooks/clerk` → insert/update/soft-delete `users` row.

Role is assigned after sign-up in an `/onboarding` step that writes to Supabase. Manager role is set manually in the DB by a founder; there is no manager self-signup.

---

## Consequences

**Positive**
- Social OAuth and hosted UI out of the box. No custom password reset flow to build or maintain.
- Clerk middleware protects routes at the edge. Cleaner than rolling our own session checks.
- Role-based routing isolates brand, creator, manager surfaces without leaking route existence.
- Onboarding UX beats Supabase Auth defaults, which matters at the Step 5 conversion moment.

**Negative**
- Two auth surfaces to reason about. Clerk user ID and Supabase user ID are linked by `clerk_id`. Every RLS policy must resolve identity through the JWT `sub` claim.
- Webhook dependency. If the Clerk → Supabase sync fails, a new user exists in Clerk but not in Supabase. Mitigation: webhook retry queue + daily reconciliation job + `/api/auth/me` auto-provisions the Supabase row if missing.
- Third-party cost scales with MAU. At 10K MAU, Clerk costs ~£250/month. Budget.
- Vendor lock-in on auth. If Clerk raises prices or changes terms, migration is non-trivial (user IDs are Clerk-issued).

**Neutral**
- Email changes must propagate: Clerk is source of truth, webhook syncs email to Supabase.
- Account deletion: soft-delete in Supabase (retain for 30 days per GDPR + dispute resolution), hard-delete in Clerk.

---

## Alternatives considered

**Supabase Auth** (rejected)
- Pros: single vendor, zero sync overhead, RLS native to `auth.uid()`.
- Cons: social OAuth flow requires more setup per provider, hosted UI is minimal and would require custom rebuild, email templates less polished, role management is DIY on top of the base JWT. The UX gap at sign-up would cost us planner conversions.

**NextAuth (Auth.js)** (rejected)
- Pros: open-source, flexible, self-hosted.
- Cons: no hosted UI, every feature is DIY (password reset pages, email verification, user management admin), more infra to maintain. Higher complexity for a two-founder team.

**Roll our own** (rejected)
- Not seriously considered. Security posture + time cost > any marginal benefit.

---

## Revisit trigger

Revisit this ADR if:
- Clerk MAU cost exceeds £1000/month and the growth curve suggests worse ahead.
- Clerk discontinues UK or EU data residency.
- A compliance requirement (e.g. a specific SOC2 control or a regulator demand) forces first-party identity storage.

---

## References

- `bridgr-sdd.md` SPEC-003 (Clerk wiring)
- `bridgr-domain.md` Section 3.1 (User entity)
- `bridgr-master-spec.md` Section 10 (Tech Stack)
