# ADR 004: Supabase Auth replaces Clerk

**Status:** Accepted
**Date:** 2026-04-22
**Decision owner:** Founding team
**Supersedes:** ADR-001

---

## Context

ADR-001 selected Clerk for authentication based on its polished hosted UI and OAuth support. Since then, the team has decided to reduce vendor count and simplify the architecture. With Supabase already locked as the database and realtime provider, using Supabase Auth eliminates the webhook sync layer, the dual-identity resolution, and one monthly bill.

The original concern about sign-up UX quality at the Step 5 planner conversion moment remains valid, but Supabase Auth's email/password and social OAuth flows are sufficient for MVP. Custom-styled sign-up forms using Supabase's JS client provide the same level of control.

---

## Decision

Use **Supabase Auth** as the authentication provider. Remove Clerk entirely.

Architecture:
- Supabase Auth owns: sign-up, sign-in, social OAuth (Google at minimum), email verification, password reset, session management.
- The `users` table uses `id` set to `auth.uid()` on insert. No separate `clerk_id` column.
- RLS policies use `auth.uid()` directly instead of resolving through a `clerk_id` join.
- Route protection via Next.js middleware using `@supabase/ssr` session helpers.
- Role is assigned after sign-up in an `/onboarding` step that writes to `users.role`. Manager role is set manually in the DB.

---

## Consequences

**Positive**
- Single vendor for auth and data. No webhook sync, no dual-identity resolution, no retry queue.
- RLS policies are simpler: `auth.uid()` resolves directly to the `users.id` primary key.
- No monthly Clerk cost scaling with MAU.
- Session management and database are co-located, reducing latency on authenticated queries.

**Negative**
- Social OAuth setup requires more configuration per provider (Supabase dashboard + provider console).
- No hosted UI component out of the box. Sign-up and sign-in forms are custom-built.
- Email templates are less polished than Clerk's defaults. Custom React Email templates (SPEC-032) will handle this.
- No Clerk-style user management admin panel. Manager uses Supabase dashboard or the admin UI built in Phase 6.

**Neutral**
- Email verification flow is built into Supabase Auth. Works the same as Clerk.
- Password reset is built into Supabase Auth. No custom flow needed.
- Account deletion: delete from `auth.users` cascades. GDPR soft-delete handled at app layer.

---

## Schema impact

1. Remove `clerk_id` column from `users` table.
2. `users.id` is set to `auth.uid()` on insert (not `uuid_generate_v4()`).
3. Simplify `current_user_id()` to return `auth.uid()` directly.
4. `current_user_role()` queries `where id = auth.uid()` instead of `where clerk_id = auth.jwt()->>'sub'`.
5. Remove `citext` extension (email uniqueness handled by Supabase Auth, not the `users` table).

---

## Revisit trigger

Revisit this ADR if:
- Supabase Auth lacks a required OAuth provider that Clerk supports.
- The custom sign-up form conversion rate at Step 5 is measurably lower than expected.
- A compliance requirement forces hosted, auditable auth infrastructure separate from the database.

---

## References

- ADR-001 (superseded)
- `bridgr-sdd.md` SPEC-003 (auth wiring)
- `bridgr-domain.md` Section 3.1 (User entity)
