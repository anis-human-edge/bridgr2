# ADR 006: Netlify replaces Vercel for deployment

**Status:** Accepted
**Date:** 2026-04-22
**Decision owner:** Founding team

---

## Context

The original tech stack specified Vercel for deployment due to its tight Next.js integration. The team prefers Netlify as their deployment platform. Netlify supports Next.js via `@netlify/plugin-nextjs` and provides preview deploys, edge functions, and serverless functions.

---

## Decision

Use **Netlify** for all deployment. Remove Vercel dependency.

Architecture:
- `@netlify/plugin-nextjs` handles Next.js App Router SSR, API routes, and static generation.
- Netlify Edge Functions handle middleware (auth session checks, route protection).
- Netlify Functions (serverless) handle API routes and background jobs triggered by Inngest.
- Preview deploys on every PR via Netlify's git integration.
- Affiliate redirect (SPEC-025) uses a Netlify Edge Function for sub-150ms response time.

---

## Consequences

**Positive**
- Team already has Netlify account provisioned.
- Preview deploys work out of the box with git integration.
- Edge Functions support the same use cases as Vercel Edge Runtime.
- No Vercel vendor lock-in.

**Negative**
- Next.js support on Netlify is via a plugin, not native. Some Next.js features may behave slightly differently or lag behind Vercel's support.
- Middleware runs as Netlify Edge Functions, which have a different runtime from Vercel's Edge Middleware (Deno-based vs V8).
- ISR (Incremental Static Regeneration) support may differ. Test SSR/ISR behaviour for product profile pages (SPEC-010).
- Serverless function size limits on Netlify (50MB compressed) may affect Puppeteer for PDF generation (SPEC-034). Mitigation: use Inngest's hosted execution for Puppeteer jobs.

**Neutral**
- Environment variable management is similar (Netlify dashboard or `netlify.toml`).
- Build times are comparable.
- DNS and domain configuration is straightforward on both platforms.

---

## Revisit trigger

Revisit this ADR if:
- A critical Next.js feature (e.g., Server Actions, Partial Prerendering) is unsupported or broken on Netlify.
- Netlify Edge Function cold starts exceed 500ms, impacting auth middleware performance.
- The Netlify Next.js plugin falls more than one major version behind Next.js releases.

---

## References

- `bridgr-sdd.md` Section 2 (Tech Stack)
- `bridgr-master-spec.md` Section 10 (Tech Stack)
