# Bridgr — Agent Operating Manual

> Read this file at the start of every session. If anything below conflicts with another doc, this file is the tie-breaker for agent behaviour. For domain facts, the priority is: `bridgr-master-spec.md` > `bridgr-domain.md` > `bridgr-prd.md` > `bridgr-context.md`.

---

## 1. What Bridgr is

Product launch trustpad and creator career launchpad. UK skincare, health, wellness.

**For brands:** launch products with AI-native market intelligence + real-time feedback from local creators.
**For creators:** build a professionally recognised profile through contribution quality, not follower count.

**Core principle (governs every decision):** the interaction data IS the product. Every action by either side must build knowledge, understanding, and trust that makes the commercial partnership inevitable rather than speculative.

If an implementation choice does not serve this principle, it is wrong.

---

## 2. Stack (locked, do not change without an ADR)

| Layer | Choice |
|---|---|
| Framework | Next.js 14 App Router |
| Language | TypeScript strict |
| Styling | Tailwind + CSS variables, shadcn/ui, Radix |
| Auth | Supabase Auth (see ADR-004, supersedes ADR-001) |
| DB | Supabase Postgres + RLS (see ADR-003) |
| Realtime | Supabase Realtime (Postgres CDC) |
| AI | Claude API via Anthropic SDK + Perplexity (see ADR-005) |
| Jobs | Inngest |
| Storage | Cloudflare R2 |
| Email | Resend + React Email |
| Payments | Stripe Connect UK |
| Affiliate | Custom first-party (see ADR-002) |
| Analytics | PostHog |
| Testing | Vitest + Playwright |
| Deploy | Netlify (web) + Supabase (DB) (see ADR-006) |

To change any layer, write a new ADR in `/docs/adr/` first. Do not bypass.

---

## 3. Repo layout

```
bridgr/
  apps/web/                    Next.js app
    app/(public)/              Landing, planner, public product profiles
    app/(auth)/                Sign-in / sign-up
    app/brand/                 Brand-role routes
    app/creator/               Creator-role routes
    app/admin/                 Manager-only routes
    app/api/                   Route handlers
    lib/ai/                    GPT-4o + Perplexity clients
    lib/ai/prompts/            Versioned prompt library
    lib/db/                    Supabase client + queries
    lib/inngest/               Background job definitions
    lib/visibility/            Central visibility filter (mirrors RLS)
    emails/                    React Email templates
  packages/ui/                 Shared shadcn components
  packages/types/              Shared TS types (DB types generated)
  supabase/migrations/         SQL migrations
  supabase/rls/                RLS policy files
  docs/adr/                    Architecture decisions
  specs/                       SDD + per-spec docs
```

---

## 4. Visibility architecture (non-negotiable)

Visibility is enforced at **four layers, in this order of authority:**

1. **Postgres RLS.** Source of truth. Every query is filtered server-side by the DB. See `/supabase/rls/` and ADR-003.
2. **API route checks.** Belt and braces. Route handlers re-verify role and ownership before mutation.
3. **`lib/visibility/` helpers.** Client-side pre-filtering so UIs render correct empty states instead of 403s.
4. **UI respect.** Components never render data marked hidden by layer 1, even if it somehow leaked.

**Four visibility levels each side** (brands and creators): Open to all / Default / Selective / Private.

**Manager bypass** via service role only. Never expose service role to the browser.

**When in doubt, fail closed.** Return empty, not 403. A 403 leaks that a record exists.

Tests: `tests/rls.test.ts` must pass before any PR merges. 30+ cases covering every role × visibility-level × operation combination.

---

## 5. Role colour coding

Every UI element that is role-specific uses the matching CSS variable. No exceptions.

| Role | Token | Hex | Use |
|---|---|---|---|
| Brand-facing | `--brand-red` | `#c03b1b` | Brand CTAs, brand dashboard accents |
| Creator-facing | `--creator-green` | `#1c5c3f` | Creator CTAs, creator dashboard accents |
| AI-generated | `--ai-purple` | `#3d3075` | Any AI output, always with ✦ prefix |
| Manager-only | `--manager-amber` | `#c49a3c` | Data invisible to brands and creators |

If you cannot decide which colour applies, the feature probably needs re-scoping.

---

## 6. AI content labelling

Every AI-generated value in the UI:
- Prefix with ✦
- Use `--ai-purple` accent colour
- Include a "How is this calculated?" tooltip with plain-English explanation
- Never reveal model name, weights, prompt text, or methodology details that would let someone game the score

Prompts live in `/lib/ai/prompts/`, versioned, one file per prompt. Not inline in route handlers.

---

## 7. Scoring discipline

- Never display a raw numeric score to a brand or creator. Tier labels only (Recognised / Active / New).
- Every score paired with plain-English interpretation ("You're in the top contributing creators this cycle").
- Managers see numeric scores. Brands and creators do not.
- Scores lock when the Top 10 is published. Override blocked after lock.
- Every override requires a written reason (min 50 chars) and is logged to `manager_actions`.

---

## 8. Messaging rules

Cold-contact is blocked. A message thread opens only when one of:
- A deal exists between the two parties (active or completed)
- A manager has created an event match
- A promote-intent signal fired within the last 30 days (one-time brand reply unlock)
- Pro DM subscription (separate private thread, not visible in public comments)

Enforce at the API layer AND in RLS. Defence in depth.

---

## 9. Always do

- Read the current spec file completely before writing code.
- Validate every user input with Zod before DB writes.
- Debounce auto-saves at 800ms. Show a success toast. Never block UI.
- Use Next.js Image component everywhere. WebP by default.
- Use `next/font` for fonts. No external font CDNs.
- Generate DB types via `supabase gen types typescript` after every migration. Commit the generated file.
- Write RLS tests when adding any table.
- Update `/specs/STATUS.md` when a spec completes.
- Link the PR description to the SPEC-ID.
- Run `pnpm lint && pnpm typecheck && pnpm test` before requesting review.

---

## 10. Never do

- No `any` type without an inline comment justifying it.
- No inline hex colours. Only CSS variables from `/app/globals.css`.
- No em dashes. Use commas, full stops, or colons.
- No buzzwords in code, comments, or copy: revolutionary, seamless, robust, scalable, best-in-class, leverage (as verb), unlock, synergy, disruptive.
- No raw numeric scores in brand-facing or creator-facing UI.
- No third-party affiliate tracking pixels. First-party only.
- No file attachments in messages (text only for MVP).
- No cold messaging between brands and creators.
- No secrets in client bundles. `NEXT_PUBLIC_*` is public.
- No bypassing Clerk middleware. Every protected route goes through it.
- No starting a new spec before the previous one is merged.
- No inventing scope. If a spec is ambiguous, stop and ask.
- No direct writes to the service-role connection from client code.

---

## 11. File and naming conventions

| Thing | Convention | Example |
|---|---|---|
| Files | kebab-case | `product-profile.tsx` |
| Components | PascalCase | `ProductProfile` |
| Hooks | `use*` | `useCycleStatus` |
| Server actions | `*Action` | `publishProductAction` |
| Route groups | parentheses | `(public)`, `(auth)` |
| Types (shared) | `packages/types` | `DbProduct` |
| Zod schemas | `*.schema.ts` | `product.schema.ts` |
| Tests | `*.spec.ts` (E2E) or `*.test.ts` (unit) | `planner.spec.ts` |

---

## 12. Commit and PR format

Commits:
```
feat(bridgr): [SPEC-XXX] short description
fix(bridgr): [SPEC-XXX] short description
chore(bridgr): short description
```

One spec per PR. PR description must:
1. Reference the SPEC-ID in the title.
2. Check off every acceptance criterion (or mark why not met).
3. Paste the output of every verification command.
4. Flag any ambiguity found during implementation for the next spec.

---

## 13. Writing for users (copy rules)

- Plus Jakarta Sans everywhere except specified exceptions (Playfair serif for headlines and product names, DM Mono for data and timestamps).
- No em dashes. No semicolons as stylistic choices.
- Every error message must give a next action, not just "something went wrong".
- Every empty state must be helpful or positive. Never a blank screen.
- Brand copy: direct, builder tone, specific numbers, no marketing fluff.
- Creator copy: warm, practical, respects their professional identity.
- Manager copy: terse, operational, assumes context.

---

## 14. When ambiguity appears

Resolution order:
1. Check `bridgr-master-spec.md` first.
2. If silent, check `bridgr-domain.md`.
3. If silent, check `bridgr-prd.md`.
4. If silent, check `bridgr-context.md`.
5. If still silent, stop and ask in the PR. Do not invent.

Never resolve ambiguity by picking the simpler option to move faster. Ask.

---

## 15. Definition of done (per spec)

A spec is done when all of the following are true:

- [ ] All acceptance criteria met.
- [ ] All verification commands run clean.
- [ ] TypeScript strict passes.
- [ ] ESLint passes.
- [ ] Unit tests added for non-trivial logic.
- [ ] E2E test added for user-facing flows.
- [ ] RLS tests pass if data access changed.
- [ ] Lighthouse check (UI changes) scores ≥ 85 performance, ≥ 95 accessibility.
- [ ] Docs updated if public surface changed.
- [ ] `specs/STATUS.md` updated with completion date.

If any box cannot be checked, the spec is not done. Do not merge.

---

*Last updated: April 2026. Update this file whenever a rule here is corrected or added. Version with git, not in this file.*
