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
  cycleName: string;
  productPoolUrl: string;
  endsAt: string;
};

export default function CycleFeedbackOpenEmail({
  cycleName = "May 2026",
  productPoolUrl = "https://bridgr.co/creator/products",
  endsAt = "31 May 2026",
}: Props) {
  return (
    <EmailLayout preview={`Feedback stage is now open for ${cycleName}`}>
      <Text style={heading}>Feedback stage is now open</Text>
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
          Cycle: {cycleName} | Closes: {endsAt}
        </Text>
      </Section>
      <Text style={paragraph}>
        Products are ready for your feedback. Browse the pool, engage with
        products that match your expertise, and share honest, detailed
        opinions.
      </Text>
      <Text style={paragraph}>
        Quality contributions build your standing. Thoughtful comments carry
        more weight than quick reactions.
      </Text>
      <Link href={productPoolUrl} style={ctaButton(CREATOR_GREEN)}>
        Browse products
      </Link>
      <Text style={{ ...secondaryText, marginTop: "24px" }}>
        Your engagement during feedback directly affects your tier and
        visibility to brands.
      </Text>
    </EmailLayout>
  );
}
