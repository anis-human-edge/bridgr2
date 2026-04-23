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
  resolution: string;
  resolutionNotes: string;
  dealUrl: string;
};

export default function DisputeResolvedEmail({
  productName = "Product Name",
  resolution = "Side with brand",
  resolutionNotes = "After reviewing the evidence, the original terms stand.",
  dealUrl = "https://bridgr.co/brand/deals",
}: Props) {
  return (
    <EmailLayout
      preview={`Dispute resolved: ${productName}`}
      showUnsubscribe={false}
    >
      <Text style={heading}>Dispute resolved</Text>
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
          {productName}
        </Text>
        <Text
          style={{
            fontSize: "14px",
            color: TEXT_DARK,
            margin: "0",
            fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
          }}
        >
          Resolution: {resolution}
        </Text>
      </Section>
      <Text style={paragraph}>{resolutionNotes}</Text>
      <Text style={paragraph}>
        The deal status has been updated. If the deal was not voided, it is now
        active again.
      </Text>
      <Link href={dealUrl} style={ctaButton(BRAND_RED)}>
        View deal
      </Link>
      <Text style={{ ...secondaryText, marginTop: "24px" }}>
        This is a transactional email. If you believe this resolution is
        incorrect, contact the Bridgr team directly.
      </Text>
    </EmailLayout>
  );
}
