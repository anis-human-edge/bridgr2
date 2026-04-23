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
  rank: number;
  cycleName: string;
  top10Url: string;
};

export default function Top10CreatorEmail({
  displayName = "Creator",
  rank = 5,
  cycleName = "May 2026",
  top10Url = "https://bridgr.co/cycles/example/top10",
}: Props) {
  return (
    <EmailLayout preview={`You are in the Top 10 for ${cycleName}`}>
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
          #{rank} | {displayName} | {cycleName}
        </Text>
      </Section>
      <Text style={paragraph}>
        Your contributions this cycle have earned you a spot in the Top 10.
        This recognition is visible to all brands on the platform.
      </Text>
      <Text style={paragraph}>
        Top 10 creators get priority deal invitations and featured placement
        during event night.
      </Text>
      <Link href={top10Url} style={ctaButton(CREATOR_GREEN)}>
        View the Top 10
      </Link>
      <Text style={{ ...secondaryText, marginTop: "24px" }}>
        Keep contributing quality feedback to maintain your standing in future
        cycles.
      </Text>
    </EmailLayout>
  );
}
