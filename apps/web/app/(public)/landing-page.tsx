"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Search,
  BarChart3,
  Users,

  Shield,
  Eye,
  Sparkles,
  Clock,
  TrendingUp,
  Star,
  CheckCircle2,
  Globe,
  MessageSquare,
  Zap,
  Award,
  Target,
  UserCheck,
  Layers,
  FileText,
  Handshake,
} from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.12 } },
};

function Section({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
      variants={stagger}
      className={`px-6 py-20 md:py-28 ${className}`}
    >
      <div className="mx-auto max-w-6xl">{children}</div>
    </motion.section>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <motion.span
      variants={fadeUp}
      className="mb-3 inline-block font-mono text-xs uppercase tracking-widest text-amber-gold"
    >
      {children}
    </motion.span>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <motion.h2
      variants={fadeUp}
      className="font-serif text-3xl font-bold text-text-primary md:text-4xl lg:text-5xl"
    >
      {children}
    </motion.h2>
  );
}

function SectionSub({ children }: { children: React.ReactNode }) {
  return (
    <motion.p
      variants={fadeUp}
      className="mt-4 max-w-2xl text-lg text-text-secondary"
    >
      {children}
    </motion.p>
  );
}

// ─── Section 1: Hero ──────────────────────────────────────────────────────────

function Hero() {
  return (
    <Section className="flex min-h-[85vh] items-center pt-32 md:pt-28">
      <div className="flex flex-col items-center text-center">
        <motion.span
          variants={fadeUp}
          className="mb-6 font-mono text-xs uppercase tracking-widest text-amber-gold"
        >
          UK Skincare, Health &amp; Wellness
        </motion.span>
        <motion.h1
          variants={fadeUp}
          className="font-serif text-5xl font-bold leading-tight text-text-primary md:text-6xl lg:text-7xl"
        >
          The product launch trustpad
        </motion.h1>
        <motion.p
          variants={fadeUp}
          className="mt-6 max-w-2xl text-lg text-text-secondary md:text-xl"
        >
          AI-native market intelligence meets real-time feedback from local
          creators. Launch smarter. Grow faster.
        </motion.p>
        <motion.div
          variants={fadeUp}
          className="mt-10 flex flex-col gap-4 sm:flex-row"
        >
          <Link
            href="/planner"
            className="rounded-[var(--form-radius)] bg-brand-red px-8 py-4 text-center font-semibold text-text-primary transition-opacity hover:opacity-90"
          >
            Launch my product
          </Link>
          <Link
            href="/creator/apply"
            className="rounded-[var(--form-radius)] bg-creator-green px-8 py-4 text-center font-semibold text-text-primary transition-opacity hover:opacity-90"
          >
            Find products to promote
          </Link>
        </motion.div>
        <motion.p
          variants={fadeUp}
          className="mt-6 text-sm text-text-muted"
        >
          Free market intelligence report. No credit card required.
        </motion.p>
      </div>
    </Section>
  );
}

// ─── Section 2: Three-Column Platform Flow ────────────────────────────────────

const flowColumns = [
  {
    role: "Brands",
    color: "text-brand-red",
    border: "border-brand-red/30",
    icon: Target,
    steps: [
      "Submit your product with AI-powered market intelligence",
      "Receive real feedback from local creators",
      "Meet matched creators at the monthly event",
      "Launch with authentic content and commission-based partnerships",
    ],
  },
  {
    role: "Platform Managers",
    color: "text-manager-amber",
    border: "border-manager-amber/30",
    icon: Shield,
    steps: [
      "Curate and approve products entering the pool",
      "Run AI audits and quality checks",
      "Manage scoring, ranking, and editorial curation",
      "Facilitate event-night deal confirmations",
    ],
  },
  {
    role: "Creators",
    color: "text-creator-green",
    border: "border-creator-green/30",
    icon: Star,
    steps: [
      "Browse vetted products before they hit mainstream",
      "Review, score, and signal interest",
      "Build standing through contribution quality",
      "Earn commission through authentic partnerships",
    ],
  },
];

function PlatformFlow() {
  return (
    <Section>
      <SectionLabel>How it works</SectionLabel>
      <SectionHeading>Three parties, one platform</SectionHeading>
      <SectionSub>
        Brands, creators, and platform managers work together through a
        structured monthly cycle that builds trust before deals happen.
      </SectionSub>

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {flowColumns.map((col) => (
          <motion.div
            key={col.role}
            variants={fadeUp}
            className={`rounded-2xl border ${col.border} bg-bg-card p-8`}
          >
            <col.icon className={`h-8 w-8 ${col.color}`} />
            <h3 className={`mt-4 text-xl font-bold ${col.color}`}>
              {col.role}
            </h3>
            <ol className="mt-6 space-y-4">
              {col.steps.map((step, i) => (
                <li key={i} className="flex gap-3 text-sm text-text-secondary">
                  <span className={`mt-0.5 font-mono text-xs ${col.color}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}

// ─── Section 3: Monthly Flagship Event ────────────────────────────────────────

const cycleStages = [
  { label: "Submission", icon: FileText, desc: "Brands submit products to the pool" },
  { label: "AI Audit", icon: Sparkles, desc: "Market position, competitors, and creator fit analysed" },
  { label: "Creator Feedback", icon: MessageSquare, desc: "Creators browse, like, comment, and score products" },
  { label: "Event Decision", icon: Layers, desc: "Brands choose Trial or Featured Launch track" },
  { label: "Top 10", icon: Award, desc: "Ranked products and creators announced" },
  { label: "Event Night", icon: Handshake, desc: "In-person pitching, demos, and deal confirmations" },
  { label: "Results", icon: TrendingUp, desc: "Content goes live, affiliate links activate, commissions tracked" },
];

function MonthlyEvent() {
  return (
    <Section>
      <SectionLabel>The monthly cycle</SectionLabel>
      <SectionHeading>One curated event, every month</SectionHeading>
      <SectionSub>
        A structured cycle that builds knowledge and trust between brands and
        creators, culminating in an in-person event where partnerships are
        confirmed.
      </SectionSub>

      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cycleStages.map((stage, i) => (
          <motion.div
            key={stage.label}
            variants={fadeUp}
            className="group rounded-xl border border-[var(--form-border-color)] bg-bg-panel p-6 transition-colors hover:border-amber-gold/30"
          >
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-amber-gold">
                {String(i + 1).padStart(2, "0")}
              </span>
              <stage.icon className="h-4 w-4 text-text-muted transition-colors group-hover:text-amber-gold" />
            </div>
            <h3 className="mt-3 font-semibold text-text-primary">
              {stage.label}
            </h3>
            <p className="mt-2 text-sm text-text-secondary">{stage.desc}</p>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}

// ─── Section 4: Brand KPI Pillars ─────────────────────────────────────────────

const brandKPIs = [
  {
    icon: Globe,
    title: "SEO Presence",
    desc: "AI-powered analysis of your search landscape, keyword opportunities, and competitive positioning.",
  },
  {
    icon: Star,
    title: "Reviews and Social Proof",
    desc: "Real feedback from local creators who have tested your product. Not paid endorsements.",
  },
  {
    icon: Eye,
    title: "User-Generated Content",
    desc: "Authentic content from creators with genuine conviction in your product.",
  },
  {
    icon: UserCheck,
    title: "Trust Transfer",
    desc: "Creator credibility transfers to your brand through structured, transparent partnerships.",
  },
  {
    icon: Users,
    title: "Word-of-Mouth Cohort",
    desc: "Build a network of creators who become long-term advocates, not one-time promoters.",
  },
];

function BrandKPIs() {
  return (
    <Section>
      <SectionLabel>For brands</SectionLabel>
      <SectionHeading>
        Five pillars of launch intelligence
      </SectionHeading>
      <SectionSub>
        Every brand on Bridgr gets structured intelligence across the five areas
        that determine whether a product launch succeeds or fails.
      </SectionSub>

      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {brandKPIs.map((kpi) => (
          <motion.div
            key={kpi.title}
            variants={fadeUp}
            className="rounded-xl border border-brand-red/20 bg-bg-card p-6"
          >
            <kpi.icon className="h-6 w-6 text-brand-red" />
            <h3 className="mt-4 font-semibold text-text-primary">
              {kpi.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
              {kpi.desc}
            </p>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}

// ─── Section 5: Creator Value ─────────────────────────────────────────────────

const creatorValues = [
  {
    icon: Search,
    title: "Discovery first",
    desc: "Access vetted products before they hit mainstream. Be the first to review, promote, and earn from emerging brands in your niche.",
  },
  {
    icon: BarChart3,
    title: "Portfolio building",
    desc: "Your reviews, scores, and deal track record on Bridgr are your professional credentials. Quality builds standing, not follower count.",
  },
  {
    icon: Zap,
    title: "Authentic conviction content",
    desc: "Promote products you genuinely believe in. Commission-based partnerships aligned with your values and your audience.",
  },
];

function CreatorValue() {
  return (
    <Section>
      <SectionLabel>For creators</SectionLabel>
      <SectionHeading>
        Your career launchpad
      </SectionHeading>
      <SectionSub>
        Build a professionally recognised profile through the quality of your
        contributions, not the size of your following.
      </SectionSub>

      <div className="mt-14 grid gap-8 md:grid-cols-3">
        {creatorValues.map((val) => (
          <motion.div
            key={val.title}
            variants={fadeUp}
            className="rounded-xl border border-creator-green/20 bg-bg-card p-8"
          >
            <val.icon className="h-8 w-8 text-creator-green" />
            <h3 className="mt-4 text-lg font-semibold text-text-primary">
              {val.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
              {val.desc}
            </p>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}

// ─── Section 6: Positioning vs Alternatives ───────────────────────────────────

const comparisonRows = [
  {
    feature: "AI market intelligence",
    bridgr: true,
    influencerAgency: false,
    affiliateNetwork: false,
    creatorMarketplace: false,
    socialTools: false,
  },
  {
    feature: "Real creator feedback before launch",
    bridgr: true,
    influencerAgency: false,
    affiliateNetwork: false,
    creatorMarketplace: false,
    socialTools: false,
  },
  {
    feature: "Structured monthly cycle",
    bridgr: true,
    influencerAgency: false,
    affiliateNetwork: false,
    creatorMarketplace: false,
    socialTools: false,
  },
  {
    feature: "In-person event matching",
    bridgr: true,
    influencerAgency: false,
    affiliateNetwork: false,
    creatorMarketplace: false,
    socialTools: false,
  },
  {
    feature: "Commission-based partnerships",
    bridgr: true,
    influencerAgency: false,
    affiliateNetwork: true,
    creatorMarketplace: true,
    socialTools: false,
  },
  {
    feature: "Creator standing by quality",
    bridgr: true,
    influencerAgency: false,
    affiliateNetwork: false,
    creatorMarketplace: false,
    socialTools: false,
  },
  {
    feature: "No upfront campaign fees",
    bridgr: true,
    influencerAgency: false,
    affiliateNetwork: true,
    creatorMarketplace: false,
    socialTools: true,
  },
  {
    feature: "First-party affiliate tracking",
    bridgr: true,
    influencerAgency: false,
    affiliateNetwork: true,
    creatorMarketplace: false,
    socialTools: false,
  },
];

const competitors = [
  { key: "influencerAgency" as const, label: "Influencer Agency" },
  { key: "affiliateNetwork" as const, label: "Affiliate Network" },
  { key: "creatorMarketplace" as const, label: "Creator Marketplace" },
  { key: "socialTools" as const, label: "Social Platform Tools" },
];

function Positioning() {
  return (
    <Section>
      <SectionLabel>Positioning</SectionLabel>
      <SectionHeading>Not another influencer platform</SectionHeading>
      <SectionSub>
        Bridgr combines market intelligence, structured trust-building, and
        in-person events. No other platform does all three.
      </SectionSub>

      <motion.div
        variants={fadeUp}
        className="mt-14 overflow-x-auto rounded-xl border border-[var(--form-border-color)]"
      >
        <table className="w-full min-w-[700px] text-sm">
          <thead>
            <tr className="border-b border-[var(--form-border-color)] bg-bg-panel">
              <th className="p-4 text-left font-medium text-text-secondary">
                Feature
              </th>
              <th className="p-4 text-center font-bold text-amber-gold">
                Bridgr
              </th>
              {competitors.map((c) => (
                <th
                  key={c.key}
                  className="p-4 text-center font-medium text-text-muted"
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {comparisonRows.map((row, i) => (
              <tr
                key={row.feature}
                className={
                  i % 2 === 0
                    ? "bg-bg-card/50"
                    : "bg-bg-panel/50"
                }
              >
                <td className="p-4 text-text-primary">{row.feature}</td>
                <td className="p-4 text-center">
                  {row.bridgr ? (
                    <CheckCircle2 className="mx-auto h-5 w-5 text-success-green" />
                  ) : (
                    <span className="text-text-muted">-</span>
                  )}
                </td>
                {competitors.map((c) => (
                  <td key={c.key} className="p-4 text-center">
                    {row[c.key] ? (
                      <CheckCircle2 className="mx-auto h-5 w-5 text-text-muted" />
                    ) : (
                      <span className="text-text-muted">-</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </Section>
  );
}

// ─── Section 7: Trust Pillars ─────────────────────────────────────────────────

const trustPillars = [
  {
    icon: Shield,
    title: "Editorial curation",
    desc: "Every product is reviewed and approved by platform managers before entering the pool. No pay-to-play.",
  },
  {
    icon: Handshake,
    title: "Physical trust",
    desc: "Monthly in-person events where brands and creators meet face to face. Digital trust confirmed in the room.",
  },
  {
    icon: Sparkles,
    title: "AI transparency",
    desc: "Every AI-generated insight is clearly marked with plain-English explanations. No black boxes.",
  },
  {
    icon: Clock,
    title: "Monthly cadence",
    desc: "Structured cycles prevent noise. One event, one ranking, one set of results per month. Quality over volume.",
  },
];

function TrustPillars() {
  return (
    <Section>
      <SectionLabel>Trust architecture</SectionLabel>
      <SectionHeading>Built for credibility</SectionHeading>
      <SectionSub>
        Trust is not a feature. It is the structure. Every layer of the platform
        is designed to make both sides confident before committing.
      </SectionSub>

      <div className="mt-14 grid gap-8 sm:grid-cols-2">
        {trustPillars.map((pillar) => (
          <motion.div
            key={pillar.title}
            variants={fadeUp}
            className="flex gap-5 rounded-xl border border-[var(--form-border-color)] bg-bg-card p-6"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-amber-gold/10">
              <pillar.icon className="h-6 w-6 text-amber-gold" />
            </div>
            <div>
              <h3 className="font-semibold text-text-primary">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                {pillar.desc}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}

// ─── Section 8: Results ───────────────────────────────────────────────────────

const metrics = [
  { value: "85%", label: "Deal confirmation rate at events", note: "Example data" },
  { value: "12x", label: "Average ROAS on creator partnerships", note: "Example data" },
  { value: "48hr", label: "Product approval SLA", note: "Platform guarantee" },
  { value: "100%", label: "First-party tracked commissions", note: "No third-party pixels" },
];

function Results() {
  return (
    <Section>
      <SectionLabel>Results</SectionLabel>
      <SectionHeading>Numbers that matter</SectionHeading>
      <SectionSub>
        Outcome metrics from the Bridgr platform.
      </SectionSub>

      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <motion.div
            key={m.label}
            variants={fadeUp}
            className="rounded-xl border border-[var(--form-border-color)] bg-bg-card p-6 text-center"
          >
            <span className="font-serif text-4xl font-bold text-amber-gold">
              {m.value}
            </span>
            <p className="mt-3 text-sm text-text-primary">{m.label}</p>
            <p className="mt-1 font-mono text-xs text-text-muted">{m.note}</p>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}

// ─── Section 9: Final CTA ─────────────────────────────────────────────────────

function FinalCTA() {
  return (
    <Section className="text-center">
      <motion.div variants={fadeUp}>
        <span className="font-mono text-xs uppercase tracking-widest text-amber-gold">
          Ready to launch?
        </span>
      </motion.div>
      <motion.h2
        variants={fadeUp}
        className="mt-4 font-serif text-4xl font-bold text-text-primary md:text-5xl"
      >
        Your product intelligence report is free
      </motion.h2>
      <motion.p
        variants={fadeUp}
        className="mx-auto mt-6 max-w-xl text-lg text-text-secondary"
      >
        Get AI-powered market intelligence, competitive analysis, and creator
        matching for your product in under 5 minutes.
      </motion.p>
      <motion.div variants={fadeUp} className="mt-10">
        <Link
          href="/planner"
          className="inline-block rounded-[var(--form-radius)] bg-brand-red px-10 py-4 text-lg font-semibold text-text-primary transition-opacity hover:opacity-90"
        >
          I am launching a product
        </Link>
      </motion.div>
    </Section>
  );
}

// ─── Section 10: Footer ───────────────────────────────────────────────────────

function Footer() {
  return (
    <footer className="border-t border-[var(--form-border-color)] bg-bg-panel px-6 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 md:flex-row">
        <div className="flex items-center gap-2">
          <span className="font-serif text-lg font-bold text-text-primary">
            Bridgr
          </span>
          <span className="font-mono text-xs text-text-muted">
            The product launch trustpad
          </span>
        </div>
        <nav className="flex gap-6 text-sm text-text-secondary">
          <Link href="/terms" className="hover:text-text-primary">
            Terms
          </Link>
          <Link href="/privacy" className="hover:text-text-primary">
            Privacy
          </Link>
          <Link
            href="mailto:hello@bridgr.co"
            className="hover:text-text-primary"
          >
            Contact
          </Link>
        </nav>
        <span className="font-mono text-xs text-text-muted">
          &copy; {new Date().getFullYear()} Bridgr Ltd
        </span>
      </div>
    </footer>
  );
}

// ─── Assembled Landing Page ───────────────────────────────────────────────────

export function LandingPage() {
  return (
    <main>
      <Hero />
      <PlatformFlow />
      <MonthlyEvent />
      <BrandKPIs />
      <CreatorValue />
      <Positioning />
      <TrustPillars />
      <Results />
      <FinalCTA />
      <Footer />
    </main>
  );
}
