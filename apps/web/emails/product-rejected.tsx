import { Link, Section, Text } from "@react-email/components";
import * as React from "react";
import {
  BRAND_RED,
  EmailLayout,
  TEXT_DARK,
  ctaButton,
  heading,
  infoBox,
  paragraph,
  secondaryText,
} from "./components/layout";

type Props = {
  productName: string;
  reason: string;
  editorUrl: string;
};

export default function ProductRejectedEmail({
  productName = "Product Name",
  reason = "Missing required information.",
  editorUrl = "https://bridgr.co/brand/products/example/edit",
}: Props) {
  return (
    <EmailLayout preview={`${productName}: update required`}>
      <Text style={heading}>Product update required</Text>
      <Section style={infoBox}>
        <Text
          style={{
            fontSize: "18px",
            fontWeight: "600",
            color: TEXT_DARK,
            margin: "0",
            fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
          }}
        >
          {productName}
        </Text>
      </Section>
      <Text style={paragraph}>
        Your product was reviewed and needs changes before it can go live.
      </Text>
      <Text style={paragraph}>
        <strong>Reason:</strong> {reason}
      </Text>
      <Text style={paragraph}>
        Update your product profile and resubmit. The review team will check
        it again within 24 hours.
      </Text>
      <Link href={editorUrl} style={ctaButton(BRAND_RED)}>
        Edit your product
      </Link>
      <Text style={{ ...secondaryText, marginTop: "24px" }}>
        Need help? Reply to this email and we will assist you.
      </Text>
    </EmailLayout>
  );
}
