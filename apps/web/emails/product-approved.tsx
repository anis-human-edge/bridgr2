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
  productUrl: string;
};

export default function ProductApprovedEmail({
  productName = "Product Name",
  productUrl = "https://bridgr.co/products/example",
}: Props) {
  return (
    <EmailLayout preview={`${productName} has been approved`}>
      <Text style={heading}>Your product has been approved</Text>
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
        Your product is now live on Bridgr. Creators can discover it, engage
        with it, and provide feedback during the current cycle.
      </Text>
      <Text style={paragraph}>
        Keep your product profile complete and up to date. Products with
        detailed information receive more quality engagement.
      </Text>
      <Link href={productUrl} style={ctaButton(BRAND_RED)}>
        View your product
      </Link>
      <Text style={{ ...secondaryText, marginTop: "24px" }}>
        Your product will be included in AI audits during the next audit stage.
      </Text>
    </EmailLayout>
  );
}
