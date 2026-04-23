import { createSupabaseServer } from "@/lib/db/supabase-server";
import { DisputesQueue } from "@/components/admin/disputes-queue";

export default async function DisputesPage() {
  const supabase = await createSupabaseServer();

  const { data: disputes } = await supabase
    .from("disputes")
    .select(
      "*, deals(id, commission_rate_pct, status, products(name), brands(company_name), creators(display_name)), users!disputes_raised_by_fkey(email)"
    )
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-8 font-serif text-3xl font-bold text-manager-amber">
        Disputes
      </h1>
      <DisputesQueue
        disputes={(disputes ?? []).map((d) => {
          const deal = d.deals as unknown as {
            id: string;
            commission_rate_pct: number;
            status: string;
            products: { name: string } | null;
            brands: { company_name: string } | null;
            creators: { display_name: string } | null;
          } | null;
          return {
            id: d.id,
            status: d.status,
            reasonCode: d.reason_code,
            description: d.description,
            evidenceUrls: d.evidence_urls,
            createdAt: d.created_at,
            raisedByEmail:
              (d.users as unknown as { email: string })?.email ?? "",
            resolution: d.resolution,
            resolutionNotes: d.resolution_notes,
            resolvedAt: d.resolved_at,
            dealId: deal?.id ?? "",
            productName: deal?.products?.name ?? "Unknown product",
            brandName: deal?.brands?.company_name ?? "Unknown brand",
            creatorName: deal?.creators?.display_name ?? "Unknown creator",
            commissionRate: deal?.commission_rate_pct ?? 0,
            dealStatus: deal?.status ?? "",
          };
        })}
      />
    </div>
  );
}
