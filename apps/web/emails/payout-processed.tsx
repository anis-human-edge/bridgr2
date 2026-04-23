import { Link, Section, Text } from "@react-email/components";
import * as React from "react";
import {
  CREATOR_GREEN,
  EmailLayout,
  TEXT_DARK,
  ctaButton,
  heading,
  infoBox,
  paragraph,
  secondaryText,
} from "./components/layout";

type Props = {
  displayName: string;
  amountFormatted: string;
  dealCount: number;
  earningsUrl: string;
};

export default function PayoutProcessedEmail({
  displayName = "Creator",
  amountFormatted = "£125.00",
  dealCount = 3,
  earningsUrl = "https://bridgr.co/creator/dashboard",
}: Props) {
  return (
    <EmailLayout
      preview={`Payout of ${amountFormatted} processed`}
      showUnsubscribe={false}
    >
      <Text style={heading}>Payout processed</Text>
      <Section style={infoBox}>
        <Text
          style={{
            fontSize: "24px",
            fontWeight: "700",
            color: TEXT_DARK,
            margin: "0 0 4px",
            fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
          }}
        >
          {amountFormatted}
        </Text>
        <Text
          style={{
            fontSize: "14px",
            color: TEXT_DARK,
            margin: "0",
            fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
          }}
        >
          From {dealCount} deal{dealCount !== 1 ? "s" : ""} | Sent to your
          connected Stripe account
        </Text>
      </Section>
      <Text style={paragraph}>
        Hi {displayName}, your earnings have been transferred. Funds typically
        arrive in your bank account within 2 to 3 business days.
      </Text>
      <Link href={earningsUrl} style={ctaButton(CREATOR_GREEN)}>
        View your earnings
      </Link>
      <Text style={{ ...secondaryText, marginTop: "24px" }}>
        This is a transactional email related to your payout. It cannot be
        unsubscribed.
      </Text>
    </EmailLayout>
  );
}
