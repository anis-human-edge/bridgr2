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
  rank: number;
  cycleName: string;
  top10Url: string;
};

export default function Top10BrandEmail({
  productName = "Product Name",
  rank = 3,
  cycleName = "May 2026",
  top10Url = "https://bridgr.co/cycles/example/top10",
}: Props) {
  return (
    <EmailLayout preview={`${productName} is in the Top 10`}>
      <Text style={heading}>You are in the Top 10</Text>
      <Section style={infoBox}>
        <Text
          style={{
            fontSize: "14px",
            fontWeight: "600",
            color: TEXT_DARK,
            margin: "0",
            fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
          }}
        >
          #{rank} | {productName} | {cycleName}
        </Text>
      </Section>
      <Text style={paragraph}>
        Your product ranked in the Top 10 for this cycle. This means creators
        and brands can see your product featured on the public leaderboard.
      </Text>
      <Text style={paragraph}>
        Top 10 products get priority visibility during event night and higher
        engagement from the creator network.
      </Text>
      <Link href={top10Url} style={ctaButton(BRAND_RED)}>
        View the Top 10
      </Link>
      <Text style={{ ...secondaryText, marginTop: "24px" }}>
        Prepare for event night. Creators will be looking to connect with top
        products.
      </Text>
    </EmailLayout>
  );
}
