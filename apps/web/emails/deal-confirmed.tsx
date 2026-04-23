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
  brandName: string;
  creatorName: string;
  commissionRate: number;
  dealUrl: string;
};

export default function DealConfirmedEmail({
  productName = "Product Name",
  brandName = "Brand Co",
  creatorName = "Creator",
  commissionRate = 15,
  dealUrl = "https://bridgr.co/brand/deals",
}: Props) {
  return (
    <EmailLayout
      preview={`Deal confirmed: ${productName}`}
      showUnsubscribe={false}
    >
      <Text style={heading}>Deal confirmed</Text>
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
          {brandName} + {creatorName} | {commissionRate}% commission
        </Text>
      </Section>
      <Text style={paragraph}>
        Both parties have confirmed this deal. Content deliverables and
        commission terms are now locked.
      </Text>
      <Text style={paragraph}>
        The creator can start submitting content. The brand can track progress
        and rate submissions from the deal page.
      </Text>
      <Link href={dealUrl} style={ctaButton(BRAND_RED)}>
        View deal details
      </Link>
      <Text style={{ ...secondaryText, marginTop: "24px" }}>
        This is a transactional email related to your active deal. It cannot be
        unsubscribed.
      </Text>
    </EmailLayout>
  );
}
