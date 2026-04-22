# ADR 005: Claude API replaces OpenAI GPT-4o

**Status:** Accepted
**Date:** 2026-04-22
**Decision owner:** Founding team

---

## Context

The original tech stack specified OpenAI GPT-4o for AI synthesis and recommendations. The team has access to the Claude API (Anthropic) and prefers to use it as the primary AI provider. Perplexity API remains for live web research (market data, competitor analysis, keyword trends), as Claude does not perform real-time web searches.

---

## Decision

Use the **Claude API via the Anthropic SDK** (`@anthropic-ai/sdk`) for all AI synthesis, analysis, and moderation tasks. Perplexity API stays for live web research.

Mapping:
- **Planner analysis (SPEC-007):** Claude synthesises Perplexity research data + user inputs into structured right-panel sections.
- **Product chatbot (SPEC-011):** Claude (Haiku or Sonnet for cost efficiency) answers product-scoped questions with streaming.
- **AI audits (SPEC-020):** Claude processes Perplexity market data into structured audit reports.
- **Scoring sentiment (SPEC-021):** Claude classifies comment sentiment (positive/constructive/concern).
- **Message moderation (SPEC-027):** Claude flags abusive content.

**Structured output approach:**
- Use Claude's tool_use feature to enforce structured JSON responses. Define a tool with the Zod schema as the input schema, and Claude will return structured data matching the schema.
- This replaces GPT-4o's `response_format: { type: "json_object" }`.
- Zod validation still applied on the response as defence in depth.

---

## Consequences

**Positive**
- Single AI vendor for all synthesis tasks (Anthropic). Simpler billing and key management.
- Claude's tool_use provides reliable structured output without prompt-level JSON enforcement.
- Streaming support via the Anthropic SDK works the same as OpenAI's streaming.

**Negative**
- Claude does not perform live web searches. Perplexity remains a required second AI vendor for market research.
- Different API shape from OpenAI. All prompt templates in `/lib/ai/prompts/` must be written for Claude's message format (system + user messages, no function calling in the OpenAI style).
- Anthropic SDK error handling differs from OpenAI's. Rate limit errors, context length errors, and content policy errors have different shapes.

**Neutral**
- Cost is comparable to GPT-4o for synthesis tasks. Claude Haiku is significantly cheaper for high-volume low-complexity tasks (chatbot, moderation).
- The SDD's AI content labelling rules (purple accent, prefix, tooltip) are model-agnostic and apply unchanged.

---

## Revisit trigger

Revisit this ADR if:
- Claude API has sustained reliability issues (>1% error rate over a week).
- A feature requires real-time web search integrated into the synthesis step (would need to evaluate Claude with search or switch back to GPT-4o with browsing).
- Anthropic discontinues the tool_use feature or changes its structured output guarantees.

---

## References

- `bridgr-sdd.md` SPEC-007 (AI engine), SPEC-011 (chatbot), SPEC-020 (audits)
- `bridgr-master-spec.md` Section 10 (Tech Stack)
