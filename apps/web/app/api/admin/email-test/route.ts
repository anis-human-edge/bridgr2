import { NextRequest, NextResponse } from "next/server";
import { getUser } from "@/lib/auth/get-user";
import { sendEmail } from "@/lib/email/send";
import type { EmailTemplate } from "@/lib/email/send";
import { z } from "zod/v4";
import { createElement } from "react";
import WelcomeBrandEmail from "@/emails/welcome-brand";
import WelcomeCreatorEmail from "@/emails/welcome-creator";
import ProductApprovedEmail from "@/emails/product-approved";
import ProductRejectedEmail from "@/emails/product-rejected";
import ReportReadyEmail from "@/emails/report-ready";
import CycleFeedbackOpenEmail from "@/emails/cycle-feedback-open";
import Top10BrandEmail from "@/emails/top10-brand";
import Top10CreatorEmail from "@/emails/top10-creator";
import DealConfirmedEmail from "@/emails/deal-confirmed";
import PayoutProcessedEmail from "@/emails/payout-processed";
import DisputeRaisedEmail from "@/emails/dispute-raised";
import DisputeResolvedEmail from "@/emails/dispute-resolved";

const testSchema = z.object({
  template: z.enum([
    "welcome_brand",
    "welcome_creator",
    "product_approved",
    "product_rejected",
    "report_ready",
    "cycle_feedback_open",
    "top10_brand",
    "top10_creator",
    "deal_confirmed",
    "payout_processed",
    "dispute_raised",
    "dispute_resolved",
  ]),
  to: z.email(),
});

const SAMPLE_TEMPLATES: Record<EmailTemplate, () => React.ReactElement> = {
  welcome_brand: () =>
    createElement(WelcomeBrandEmail, {
      companyName: "Test Brand Ltd",
      dashboardUrl: "https://bridgr.co/brand/dashboard",
    }),
  welcome_creator: () =>
    createElement(WelcomeCreatorEmail, {
      displayName: "Test Creator",
      profileUrl: "https://bridgr.co/creator/dashboard",
    }),
  product_approved: () =>
    createElement(ProductApprovedEmail, {
      productName: "Hydrating Serum",
      productUrl: "https://bridgr.co/products/test",
    }),
  product_rejected: () =>
    createElement(ProductRejectedEmail, {
      productName: "Hydrating Serum",
      reason: "Product images are missing. Please upload at least 3 images.",
      editorUrl: "https://bridgr.co/brand/products/test/edit",
    }),
  report_ready: () =>
    createElement(ReportReadyEmail, {
      productName: "Hydrating Serum",
      reportUrl: "https://bridgr.co/brand/products/test/report",
    }),
  cycle_feedback_open: () =>
    createElement(CycleFeedbackOpenEmail, {
      cycleName: "May 2026",
      productPoolUrl: "https://bridgr.co/creator/products",
      endsAt: "31 May 2026",
    }),
  top10_brand: () =>
    createElement(Top10BrandEmail, {
      productName: "Hydrating Serum",
      rank: 3,
      cycleName: "May 2026",
      top10Url: "https://bridgr.co/cycles/test/top10",
    }),
  top10_creator: () =>
    createElement(Top10CreatorEmail, {
      displayName: "Test Creator",
      rank: 5,
      cycleName: "May 2026",
      top10Url: "https://bridgr.co/cycles/test/top10",
    }),
  deal_confirmed: () =>
    createElement(DealConfirmedEmail, {
      productName: "Hydrating Serum",
      brandName: "Test Brand Ltd",
      creatorName: "Test Creator",
      commissionRate: 15,
      dealUrl: "https://bridgr.co/brand/deals",
    }),
  payout_processed: () =>
    createElement(PayoutProcessedEmail, {
      displayName: "Test Creator",
      amountFormatted: "£125.00",
      dealCount: 3,
      earningsUrl: "https://bridgr.co/creator/dashboard",
    }),
  dispute_raised: () =>
    createElement(DisputeRaisedEmail, {
      productName: "Hydrating Serum",
      brandName: "Test Brand Ltd",
      creatorName: "Test Creator",
      reasonCode: "Terms disagreement",
      raisedBy: "brand",
      disputeUrl: "https://bridgr.co/admin/disputes",
    }),
  dispute_resolved: () =>
    createElement(DisputeResolvedEmail, {
      productName: "Hydrating Serum",
      resolution: "Side with brand",
      resolutionNotes:
        "After reviewing the evidence, the original terms stand.",
      dealUrl: "https://bridgr.co/brand/deals",
    }),
};

export async function POST(request: NextRequest) {
  const auth = await getUser();

  if (!auth || auth.dbUser.role !== "manager") {
    return NextResponse.json(
      { error: "Manager access required" },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = testSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const react = SAMPLE_TEMPLATES[parsed.data.template]();

  await sendEmail({
    to: parsed.data.to,
    template: parsed.data.template,
    react,
  });

  return NextResponse.json({ ok: true, template: parsed.data.template });
}
