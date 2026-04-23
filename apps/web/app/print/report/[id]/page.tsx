import { createSupabaseServer } from "@/lib/db/supabase-server";
import { notFound } from "next/navigation";
import type { Json } from "@bridgr/types";

type CompetitorEntry = {
  name: string;
  positioning: string;
  market_share?: string;
};

type KeywordEntry = {
  keyword: string;
  volume?: number;
  difficulty?: string;
};

type CreatorFitEntry = {
  subcategory: string;
  fit_score: number;
  pool_size?: number;
};

export default async function ReportPrintPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: productId } = await params;
  const supabase = await createSupabaseServer();

  const { data: product } = await supabase
    .from("products")
    .select(
      "*, brands(company_name, category, location), ai_audits(*, cycles(name))"
    )
    .eq("id", productId)
    .single();

  if (!product) notFound();

  const brand = product.brands as unknown as {
    company_name: string;
    category: string;
    location: string;
  } | null;

  const audits = (product.ai_audits ?? []) as unknown as Array<{
    id: string;
    status: string;
    overall_score: number | null;
    market_value_gbp_pence: number | null;
    growth_rate_pct: number | null;
    competitor_data: Json;
    keyword_opportunities: Json;
    creator_fit_by_subcategory: Json;
    ai_recommendations: string[];
    created_at: string;
    cycles: { name: string } | null;
  }>;

  const latestAudit = audits
    .filter((a) => a.status === "complete")
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )[0];

  const competitors = (
    latestAudit?.competitor_data
      ? Array.isArray(latestAudit.competitor_data)
        ? latestAudit.competitor_data
        : []
      : []
  ) as CompetitorEntry[];

  const keywords = (
    latestAudit?.keyword_opportunities
      ? Array.isArray(latestAudit.keyword_opportunities)
        ? latestAudit.keyword_opportunities
        : []
      : []
  ) as KeywordEntry[];

  const creatorFit = (
    latestAudit?.creator_fit_by_subcategory
      ? Array.isArray(latestAudit.creator_fit_by_subcategory)
        ? latestAudit.creator_fit_by_subcategory
        : []
      : []
  ) as CreatorFitEntry[];

  const now = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <html lang="en">
      <head>
        <style
          dangerouslySetInnerHTML={{
            __html: `
            @page { size: A4; margin: 20mm; }
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body {
              font-family: 'Plus Jakarta Sans', -apple-system, sans-serif;
              font-size: 11pt;
              line-height: 1.5;
              color: #1a1a1a;
              background: #faf8f5;
            }
            .cover {
              page-break-after: always;
              display: flex;
              flex-direction: column;
              justify-content: center;
              min-height: 90vh;
              padding: 40px;
            }
            .cover-brand {
              font-size: 14pt;
              color: #555;
              margin-bottom: 8px;
              letter-spacing: 2px;
              text-transform: uppercase;
            }
            .cover-product {
              font-size: 36pt;
              font-weight: 800;
              color: #0d0e14;
              margin-bottom: 24px;
              line-height: 1.1;
            }
            .cover-meta {
              font-size: 11pt;
              color: #555;
            }
            .cover-footer {
              margin-top: auto;
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
            }
            .cover-logo {
              font-size: 24pt;
              font-weight: 800;
              color: #0d0e14;
            }
            .cover-date { font-size: 10pt; color: #888; }
            .section {
              page-break-inside: avoid;
              margin-bottom: 32px;
            }
            .section-title {
              font-size: 16pt;
              font-weight: 700;
              color: #0d0e14;
              margin-bottom: 12px;
              padding-bottom: 8px;
              border-bottom: 2px solid #e5e2dd;
            }
            .section-number {
              display: inline-block;
              width: 28px;
              height: 28px;
              line-height: 28px;
              text-align: center;
              border-radius: 50%;
              background: #3d3075;
              color: white;
              font-size: 12pt;
              font-weight: 600;
              margin-right: 8px;
              vertical-align: middle;
            }
            .stat-grid {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 12px;
              margin-bottom: 16px;
            }
            .stat-card {
              background: white;
              border: 1px solid #e5e2dd;
              border-radius: 8px;
              padding: 12px;
            }
            .stat-label { font-size: 9pt; color: #888; text-transform: uppercase; letter-spacing: 0.5px; }
            .stat-value { font-size: 18pt; font-weight: 700; color: #0d0e14; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
            th { background: #f0ede8; text-align: left; padding: 8px 12px; font-size: 9pt; text-transform: uppercase; letter-spacing: 0.5px; color: #555; }
            td { padding: 8px 12px; border-bottom: 1px solid #e5e2dd; font-size: 10pt; }
            .rec-list { list-style: none; padding: 0; }
            .rec-list li {
              padding: 10px 12px;
              margin-bottom: 6px;
              background: white;
              border-left: 3px solid #3d3075;
              border-radius: 0 6px 6px 0;
              font-size: 10pt;
            }
            .bar-container { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
            .bar-label { width: 120px; font-size: 9pt; color: #555; }
            .bar-track { flex: 1; height: 12px; background: #e5e2dd; border-radius: 6px; overflow: hidden; }
            .bar-fill { height: 100%; background: #1c5c3f; border-radius: 6px; }
            .bar-value { width: 36px; font-size: 9pt; color: #555; text-align: right; }
            .ai-badge {
              display: inline-block;
              background: #3d3075;
              color: white;
              font-size: 8pt;
              padding: 2px 8px;
              border-radius: 4px;
              margin-left: 8px;
              vertical-align: middle;
            }
            .footer {
              text-align: center;
              font-size: 8pt;
              color: #888;
              margin-top: 40px;
              padding-top: 16px;
              border-top: 1px solid #e5e2dd;
            }
            a { color: #3d3075; text-decoration: none; }
            a:hover { text-decoration: underline; }
          `,
          }}
        />
      </head>
      <body>
        <div className="cover">
          <div>
            <p className="cover-brand">{brand?.company_name ?? "Brand"}</p>
            <h1 className="cover-product">{product.name}</h1>
            <p className="cover-meta">
              Intelligence Report | {brand?.category ?? "Health & Wellness"} |{" "}
              {brand?.location ?? "United Kingdom"}
            </p>
            {latestAudit?.cycles?.name && (
              <p className="cover-meta">
                Cycle: {latestAudit.cycles.name}
              </p>
            )}
          </div>
          <div className="cover-footer">
            <span className="cover-logo">Bridgr</span>
            <span className="cover-date">Generated {now}</span>
          </div>
        </div>

        <div className="section">
          <h2 className="section-title">
            <span className="section-number">1</span>
            Product Overview
          </h2>
          <div className="stat-grid">
            <div className="stat-card">
              <div className="stat-label">Category</div>
              <div className="stat-value" style={{ fontSize: "14pt" }}>
                {product.category}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Retail Price</div>
              <div className="stat-value" style={{ fontSize: "14pt" }}>
                {product.retail_price_pence
                  ? `£${(product.retail_price_pence / 100).toFixed(2)}`
                  : "N/A"}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Status</div>
              <div className="stat-value" style={{ fontSize: "14pt" }}>
                {product.status}
              </div>
            </div>
          </div>
          {product.description && (
            <p style={{ fontSize: "10pt", color: "#555" }}>
              {product.description}
            </p>
          )}
        </div>

        {latestAudit && (
          <>
            <div className="section">
              <h2 className="section-title">
                <span className="section-number">2</span>
                Market Intelligence
                <span className="ai-badge">AI Generated</span>
              </h2>
              <div className="stat-grid">
                <div className="stat-card">
                  <div className="stat-label">Overall Score</div>
                  <div className="stat-value">
                    {latestAudit.overall_score ?? "N/A"}/100
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Market Value</div>
                  <div className="stat-value" style={{ fontSize: "14pt" }}>
                    {latestAudit.market_value_gbp_pence
                      ? `£${(latestAudit.market_value_gbp_pence / 100).toLocaleString("en-GB")}`
                      : "N/A"}
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Growth Rate</div>
                  <div className="stat-value" style={{ fontSize: "14pt" }}>
                    {latestAudit.growth_rate_pct
                      ? `${latestAudit.growth_rate_pct}%`
                      : "N/A"}
                  </div>
                </div>
              </div>
            </div>

            {competitors.length > 0 && (
              <div className="section">
                <h2 className="section-title">
                  <span className="section-number">3</span>
                  Competitive Landscape
                  <span className="ai-badge">AI Generated</span>
                </h2>
                <table>
                  <thead>
                    <tr>
                      <th>Competitor</th>
                      <th>Positioning</th>
                      <th>Market Share</th>
                    </tr>
                  </thead>
                  <tbody>
                    {competitors.map((c, i) => (
                      <tr key={i}>
                        <td style={{ fontWeight: "600" }}>{c.name}</td>
                        <td>{c.positioning}</td>
                        <td>{c.market_share ?? "N/A"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {keywords.length > 0 && (
              <div className="section">
                <h2 className="section-title">
                  <span className="section-number">4</span>
                  Keyword Opportunities
                  <span className="ai-badge">AI Generated</span>
                </h2>
                <table>
                  <thead>
                    <tr>
                      <th>Keyword</th>
                      <th>Volume</th>
                      <th>Difficulty</th>
                    </tr>
                  </thead>
                  <tbody>
                    {keywords.map((k, i) => (
                      <tr key={i}>
                        <td style={{ fontWeight: "600" }}>{k.keyword}</td>
                        <td>{k.volume?.toLocaleString("en-GB") ?? "N/A"}</td>
                        <td>{k.difficulty ?? "N/A"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {creatorFit.length > 0 && (
              <div className="section">
                <h2 className="section-title">
                  <span className="section-number">5</span>
                  Creator Pool Fit
                  <span className="ai-badge">AI Generated</span>
                </h2>
                {creatorFit.map((c, i) => (
                  <div key={i} className="bar-container">
                    <span className="bar-label">{c.subcategory}</span>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{ width: `${Math.min(c.fit_score, 100)}%` }}
                      />
                    </div>
                    <span className="bar-value">{c.fit_score}%</span>
                  </div>
                ))}
                {creatorFit.some((c) => c.pool_size) && (
                  <p
                    style={{
                      fontSize: "9pt",
                      color: "#888",
                      marginTop: "8px",
                    }}
                  >
                    Pool sizes:{" "}
                    {creatorFit
                      .filter((c) => c.pool_size)
                      .map((c) => `${c.subcategory}: ${c.pool_size}`)
                      .join(" | ")}
                  </p>
                )}
              </div>
            )}

            {latestAudit.ai_recommendations.length > 0 && (
              <div className="section">
                <h2 className="section-title">
                  <span className="section-number">6</span>
                  Recommendations
                  <span className="ai-badge">AI Generated</span>
                </h2>
                <ul className="rec-list">
                  {latestAudit.ai_recommendations.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}

        {!latestAudit && (
          <div className="section">
            <h2 className="section-title">
              <span className="section-number">2</span>
              Market Intelligence
            </h2>
            <p style={{ fontSize: "10pt", color: "#555" }}>
              No AI audit data available yet. Intelligence data will appear here
              after the next audit cycle completes.
            </p>
          </div>
        )}

        <div className="footer">
          <p>
            Generated by Bridgr Intelligence Engine | {now} |
            bridgr.co
          </p>
          <p style={{ marginTop: "4px" }}>
            This report is confidential. Do not share without authorisation.
          </p>
        </div>
      </body>
    </html>
  );
}
