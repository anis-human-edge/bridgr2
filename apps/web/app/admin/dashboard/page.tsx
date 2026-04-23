import { createSupabaseServer } from "@/lib/db/supabase-server";

export default async function AdminDashboardPage() {
  const supabase = await createSupabaseServer();

  const { data: cycle } = await supabase
    .from("cycles")
    .select("id, name, stage")
    .neq("stage", "archived")
    .order("submission_opens_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { count: pendingBrands } = await supabase
    .from("brands")
    .select("id", { count: "exact", head: true })
    .eq("application_status", "pending");

  const { count: pendingCreators } = await supabase
    .from("creators")
    .select("id", { count: "exact", head: true })
    .eq("application_status", "pending");

  const { count: pendingProducts } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("status", "pending");

  const { count: openDisputes } = await supabase
    .from("disputes")
    .select("id", { count: "exact", head: true })
    .eq("status", "open");

  const { count: flaggedMessages } = await supabase
    .from("messages")
    .select("id", { count: "exact", head: true })
    .eq("flagged", true);

  const STAGES = [
    "submission",
    "audit",
    "feedback",
    "decision",
    "top10",
    "event",
    "results",
  ];

  const currentStageIdx = cycle
    ? STAGES.indexOf(cycle.stage)
    : -1;

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-8 font-serif text-3xl font-bold text-manager-amber">
        Dashboard
      </h1>

      {cycle ? (
        <div className="mb-8 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-muted">Active Cycle</p>
              <p className="text-lg font-semibold text-text-primary">
                {cycle.name}
              </p>
            </div>
            <span className="rounded-full bg-manager-amber/20 px-3 py-1 text-sm font-medium text-manager-amber">
              {cycle.stage}
            </span>
          </div>
          <div className="mt-4 flex gap-1">
            {STAGES.map((stage, i) => (
              <div
                key={stage}
                className={`h-2 flex-1 rounded-full ${
                  i <= currentStageIdx
                    ? "bg-manager-amber"
                    : "bg-[var(--form-border-color)]"
                }`}
                title={stage}
              />
            ))}
          </div>
          <div className="mt-2 flex justify-between text-xs text-text-muted">
            {STAGES.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
        </div>
      ) : (
        <div className="mb-8 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-6 text-center text-text-muted">
          No active cycle
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <QueueTile
          label="Brand Applications"
          count={pendingBrands ?? 0}
          href="/admin/applications"
        />
        <QueueTile
          label="Creator Applications"
          count={pendingCreators ?? 0}
          href="/admin/applications"
        />
        <QueueTile
          label="Products Pending"
          count={pendingProducts ?? 0}
          href="/admin/applications"
        />
        <QueueTile
          label="Open Disputes"
          count={openDisputes ?? 0}
          href="/admin/disputes"
        />
      </div>

      {(flaggedMessages ?? 0) > 0 && (
        <div className="mt-4 rounded-[var(--form-radius)] border border-brand-red/30 bg-brand-red/10 p-4">
          <p className="text-sm text-brand-red">
            {flaggedMessages} flagged message{flaggedMessages === 1 ? "" : "s"}{" "}
            pending review
          </p>
        </div>
      )}
    </div>
  );
}

function QueueTile({
  label,
  count,
  href,
}: {
  label: string;
  count: number;
  href: string;
}) {
  return (
    <a
      href={href}
      className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-4 transition-colors hover:border-manager-amber/40"
    >
      <p className="text-sm text-text-muted">{label}</p>
      <p className="mt-1 font-mono text-3xl font-bold text-manager-amber">
        {count}
      </p>
    </a>
  );
}
