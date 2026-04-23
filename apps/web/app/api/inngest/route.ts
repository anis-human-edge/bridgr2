import { serve } from "inngest/next";
import { inngest } from "@/lib/inngest/client";
import { createMonthlyCycle, advanceCycleStage } from "@/lib/inngest/cycle-cron";
import { auditProductsOnCycleStart, runProductAudit } from "@/lib/inngest/ai-audit";
import {
  computeProductScores,
  computeCreatorScores,
  triggerDailyScoring,
} from "@/lib/inngest/scoring";
import { processCreatorPayouts } from "@/lib/inngest/payouts";
import { generatePdfReport } from "@/lib/inngest/pdf-report";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [
    createMonthlyCycle,
    advanceCycleStage,
    auditProductsOnCycleStart,
    runProductAudit,
    computeProductScores,
    computeCreatorScores,
    triggerDailyScoring,
    processCreatorPayouts,
    generatePdfReport,
  ],
});
