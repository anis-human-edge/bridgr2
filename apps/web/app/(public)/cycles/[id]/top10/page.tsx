import { createSupabaseServer } from "@/lib/db/supabase-server";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createSupabaseServer();
  const { data: cycle } = await supabase
    .from("cycles")
    .select("name")
    .eq("id", id)
    .single();

  return {
    title: cycle ? `Top 10 - ${cycle.name} | Bridgr` : "Top 10 | Bridgr",
  };
}

export default async function PublicTop10Page({ params }: Props) {
  const { id: cycleId } = await params;
  const supabase = await createSupabaseServer();

  const { data: cycle } = await supabase
    .from("cycles")
    .select("id, name, stage")
    .eq("id", cycleId)
    .single();

  if (!cycle) notFound();

  const { data: topProducts } = await supabase
    .from("product_cycle_scores")
    .select("overall_rank, products(name, category, slug, hero_images, brands(company_name))")
    .eq("cycle_id", cycleId)
    .eq("top10_featured", true)
    .order("overall_rank", { ascending: true })
    .limit(10);

  const { data: topCreators } = await supabase
    .from("creator_cycle_scores")
    .select("overall_rank, tier, creators(id, display_name, product_categories, avatar_url)")
    .eq("cycle_id", cycleId)
    .eq("top10_featured", true)
    .order("overall_rank", { ascending: true })
    .limit(10);

  const hasContent =
    (topProducts && topProducts.length > 0) ||
    (topCreators && topCreators.length > 0);

  if (!hasContent) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-base px-6">
        <div className="text-center">
          <h1 className="font-serif text-3xl font-bold text-text-primary">
            Top 10 Coming Soon
          </h1>
          <p className="mt-4 text-text-secondary">
            The Top 10 for {cycle.name} has not been published yet. Check back
            soon.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-base">
      <header className="border-b border-[var(--form-border-color)] bg-bg-panel px-6 py-12 text-center">
        <p className="text-sm font-medium uppercase tracking-wider text-amber-gold">
          {cycle.name}
        </p>
        <h1 className="mt-2 font-serif text-4xl font-bold text-text-primary">
          Top 10
        </h1>
        <p className="mt-2 text-text-secondary">
          The highest-rated products and creators this cycle
        </p>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-12">
        <div className="grid gap-12 lg:grid-cols-2">
          <section>
            <h2 className="mb-6 font-serif text-2xl font-bold text-brand-red">
              Products
            </h2>
            <div className="space-y-4">
              {(topProducts ?? []).map((item) => {
                const product = item.products as {
                  name: string;
                  category: string;
                  slug: string;
                  hero_images: string[];
                  brands: { company_name: string } | null;
                } | null;
                if (!product) return null;
                return (
                  <a
                    key={item.overall_rank}
                    href={`/product/${product.slug}`}
                    className="flex items-center gap-4 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-4 transition-colors hover:border-brand-red/40"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-red/10 text-xl font-bold text-brand-red">
                      {item.overall_rank}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-serif text-lg font-semibold text-text-primary">
                        {product.name}
                      </p>
                      <p className="text-sm text-text-secondary">
                        {product.brands?.company_name} &middot;{" "}
                        {product.category}
                      </p>
                    </div>
                  </a>
                );
              })}
            </div>
          </section>

          <section>
            <h2 className="mb-6 font-serif text-2xl font-bold text-creator-green">
              Creators
            </h2>
            <div className="space-y-4">
              {(topCreators ?? []).map((item) => {
                const creator = item.creators as {
                  id: string;
                  display_name: string;
                  product_categories: string[];
                  avatar_url: string | null;
                } | null;
                if (!creator) return null;
                return (
                  <a
                    key={item.overall_rank}
                    href={`/creator/${creator.id}`}
                    className="flex items-center gap-4 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-4 transition-colors hover:border-creator-green/40"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-creator-green/10 text-xl font-bold text-creator-green">
                      {item.overall_rank}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-lg font-semibold text-text-primary">
                        {creator.display_name}
                      </p>
                      <p className="text-sm text-text-secondary">
                        {creator.product_categories?.join(", ") ?? ""} &middot;{" "}
                        {item.tier === "recognised"
                          ? "Recognised"
                          : item.tier === "active"
                            ? "Active"
                            : "New"}
                      </p>
                    </div>
                  </a>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
