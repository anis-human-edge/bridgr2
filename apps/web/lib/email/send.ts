import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM_ADDRESS = "Bridgr <noreply@bridgr.co>";

export type EmailTemplate =
  | "welcome_brand"
  | "welcome_creator"
  | "product_approved"
  | "product_rejected"
  | "report_ready"
  | "cycle_feedback_open"
  | "top10_brand"
  | "top10_creator"
  | "deal_confirmed"
  | "payout_processed"
  | "dispute_raised"
  | "dispute_resolved";

const SUBJECTS: Record<EmailTemplate, string> = {
  welcome_brand: "Welcome to Bridgr",
  welcome_creator: "Welcome to Bridgr",
  product_approved: "Your product has been approved",
  product_rejected: "Product update required",
  report_ready: "Your intelligence report is ready",
  cycle_feedback_open: "Feedback stage is now open",
  top10_brand: "You're in the Top 10",
  top10_creator: "You're in the Top 10",
  deal_confirmed: "Deal confirmed",
  payout_processed: "Payout processed",
  dispute_raised: "Dispute raised on a deal",
  dispute_resolved: "Dispute resolved",
};

export async function sendEmail({
  to,
  template,
  react,
}: {
  to: string;
  template: EmailTemplate;
  react: React.ReactElement;
}) {
  const subject = SUBJECTS[template];

  const { error } = await resend.emails.send({
    from: FROM_ADDRESS,
    to,
    subject,
    react,
  });

  if (error) {
    console.error(`Email send failed [${template}]:`, error);
    throw new Error(`Failed to send ${template} email: ${error.message}`);
  }
}
