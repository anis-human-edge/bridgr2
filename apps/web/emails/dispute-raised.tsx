import { Link, Section, Text } from "@react-email/components";
import * as React from "react";
import {
  EmailLayout,
  MANAGER_AMBER,
  TEXT_DARK,
  ctaButton,
  heading,
  infoBox,
  paragraph,
  secondaryText,
} from "./components/layout";

type Props = {
  productName: string;
  brandName: string;
  creatorName: string;
  reasonCode: string;
  raisedBy: string;
  disputeUrl: string;
};

export default function DisputeRaisedEmail({
  productName = "Product Name",
  brandName = "Brand Co",
  creatorName = "Creator",
  reasonCode = "Terms disagreement",
  raisedBy = "brand",
  disputeUrl = "https://bridgr.co/admin/disputes",
}: Props) {
  return (
    <EmailLayout
      preview={`Dispute raised: ${productName}`}
      showUnsubscribe={false}
    >
      <Text style={heading}>Dispute raised on a deal</Text>
      <Section style={infoBox}>
        <Text
          style={{
            fontSize: "14px",
            fontWeight: "600",
            color: TEXT_DARK,
            margin: "0 0 4px",
            fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
          }}
        >
          {productName}: {brandName} vs {creatorName}
        </Text>
        <Text
          style={{
            fontSize: "14px",
            color: TEXT_DARK,
            margin: "0",
            fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
          }}
        >
          Reason: {reasonCode} | Raised by: {raisedBy}
        </Text>
      </Section>
      <Text style={paragraph}>
        A dispute has been filed and requires review. The deal has been paused
        until resolution.
      </Text>
      <Link href={disputeUrl} style={ctaButton(MANAGER_AMBER)}>
        Review dispute
      </Link>
      <Text style={{ ...secondaryText, marginTop: "24px" }}>
        This notification is sent to all managers. Review and resolve promptly.
      </Text>
    </EmailLayout>
  );
}
