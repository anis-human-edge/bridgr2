import { inngest } from "./client";
import { createSupabaseService } from "@/lib/db/supabase-service";
import type { Enums } from "@bridgr/types";

async function emitStageChanged(cycleId: string, stage: string) {
  await inngest.send({
    name: "cycle/stage.changed",
    data: { cycleId, stage },
  });
}

export const createMonthlyCycle = inngest.createFunction(
  {
    id: "create-monthly-cycle",
    name: "Create Monthly Cycle",
    triggers: [{ cron: "0 0 1 * *" }],
  },
  async () => {
    const supabase = createSupabaseService();
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const name = `${now.toLocaleString("en-GB", { month: "long" })} ${year}`;

    const submissionOpens = new Date(year, month, 1);
    const feedbackCloses = new Date(year, month, 20);
    const eventDate = new Date(year, month, 28);
    const cycleCloses = new Date(year, month + 1, 0);

    const { data, error } = await supabase
      .from("cycles")
      .insert({
        name,
        stage: "submission" as Enums<"cycle_stage">,
        submission_opens_at: submissionOpens.toISOString(),
        feedback_closes_at: feedbackCloses.toISOString(),
        event_date: eventDate.toISOString(),
        cycle_closes_at: cycleCloses.toISOString(),
      })
      .select("id")
      .single();

    if (error) {
      throw new Error(`Failed to create cycle: ${error.message}`);
    }

    return { cycleId: data.id, name };
  }
);

const STAGE_TRANSITIONS: Record<string, { nextStage: Enums<"cycle_stage">; dayThreshold: number }> = {
  submission: { nextStage: "audit", dayThreshold: 8 },
  audit: { nextStage: "feedback", dayThreshold: 11 },
  feedback: { nextStage: "decision", dayThreshold: 21 },
  decision: { nextStage: "top10", dayThreshold: 24 },
  top10: { nextStage: "event", dayThreshold: 28 },
  event: { nextStage: "results", dayThreshold: 29 },
};

export const advanceCycleStage = inngest.createFunction(
  {
    id: "advance-cycle-stage",
    name: "Advance Cycle Stage",
    triggers: [{ cron: "0 6 * * *" }],
  },
  async () => {
    const supabase = createSupabaseService();

    const { data: cycle } = await supabase
      .from("cycles")
      .select("*")
      .neq("stage", "archived")
      .order("submission_opens_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!cycle) return { message: "No active cycle" };

    const now = new Date();
    const dayOfMonth = now.getDate();

    const transition = STAGE_TRANSITIONS[cycle.stage];
    if (!transition) return { message: "Cycle in terminal stage" };

    if (dayOfMonth >= transition.dayThreshold) {
      await supabase
        .from("cycles")
        .update({ stage: transition.nextStage })
        .eq("id", cycle.id);

      await emitStageChanged(cycle.id, transition.nextStage);

      return {
        cycleId: cycle.id,
        from: cycle.stage,
        to: transition.nextStage,
      };
    }

    return { message: "No transition needed", stage: cycle.stage, dayOfMonth };
  }
);
