import { inngest } from "./client";
import { createSupabaseService } from "@/lib/db/supabase-service";
import { synthesise } from "@/lib/ai/claude";
import {
  AUDIT_SYSTEM_PROMPT,
  AUDIT_TOOL_SCHEMA,
  buildAuditUserMessage,
} from "@/lib/ai/prompts/product-audit";
import type { Json } from "@bridgr/types";

export const auditProductsOnCycleStart = inngest.createFunction(
  {
    id: "audit-products-on-cycle-start",
    name: "Audit Products On Cycle Start",
    triggers: [{ event: "cycle/stage.changed" }],
  },
  async ({ event, step }) => {
    if (event.data.stage !== "audit") {
      return { skipped: true, reason: "Not audit stage" };
    }

    const supabase = createSupabaseService();
    const cycleId = event.data.cycleId as string;

    const { data: products } = await supabase
      .from("products")
      .select("id")
      .eq("status", "approved");

    if (!products || products.length === 0) {
      return { message: "No products to audit" };
    }

    for (const product of products) {
      await step.sendEvent("enqueue-product-audit", {
        name: "audit/product.requested",
        data: { productId: product.id, cycleId },
      });
    }

    return { enqueued: products.length };
  }
);

export const runProductAudit = inngest.createFunction(
  {
    id: "run-product-audit",
    name: "Run Product Audit",
    triggers: [{ event: "audit/product.requested" }],
    retries: 3,
  },
  async ({ event }) => {
    const { productId, cycleId } = event.data as {
      productId: string;
      cycleId: string;
    };
    const supabase = createSupabaseService();
    const startTime = Date.now();

    const { data: product } = await supabase
      .from("products")
      .select("*, brands(company_name)")
      .eq("id", productId)
      .single();

    if (!product) {
      await supabase.from("ai_audits").insert({
        product_id: productId,
        cycle_id: cycleId,
        status: "failed",
        error_message: "Product not found",
      });
      return { error: "Product not found" };
    }

    try {
      const userMessage = buildAuditUserMessage(product);

      const result = await synthesise<{
        overall_score: number;
        market_value_gbp_pence?: number;
        growth_rate_pct: number;
        competitor_data: unknown[];
        keyword_opportunities: unknown[];
        creator_fit_by_subcategory: unknown[];
        recommendations: string[];
      }>(AUDIT_SYSTEM_PROMPT, userMessage, AUDIT_TOOL_SCHEMA);

      const duration = Date.now() - startTime;

      await supabase.from("ai_audits").insert({
        product_id: productId,
        cycle_id: cycleId,
        status: "completed",
        overall_score: result.overall_score,
        market_value_gbp_pence: result.market_value_gbp_pence ?? null,
        growth_rate_pct: result.growth_rate_pct,
        competitor_data: result.competitor_data as Json,
        keyword_opportunities: result.keyword_opportunities as Json,
        creator_fit_by_subcategory: result.creator_fit_by_subcategory as Json,
        ai_recommendations: result.recommendations,
        raw_llm_output: result as unknown as Json,
        run_duration_ms: duration,
      });

      return { productId, status: "completed", duration };
    } catch (err) {
      const duration = Date.now() - startTime;
      const errorMessage =
        err instanceof Error ? err.message : "Unknown error";

      await supabase.from("ai_audits").insert({
        product_id: productId,
        cycle_id: cycleId,
        status: "failed",
        error_message: errorMessage,
        run_duration_ms: duration,
      });

      throw err;
    }
  }
);
