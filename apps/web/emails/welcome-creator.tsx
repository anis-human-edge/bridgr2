import { Link, Text } from "@react-email/components";
import * as React from "react";
import {
  CREATOR_GREEN,
  EmailLayout,
  ctaButton,
  heading,
  paragraph,
  secondaryText,
} from "./components/layout";

type Props = {
  displayName: string;
  profileUrl: string;
};

export default function WelcomeCreatorEmail({
  displayName = "Creator",
  profileUrl = "https://bridgr.co/creator/dashboard",
}: Props) {
  return (
    <EmailLayout preview={`Welcome to Bridgr, ${displayName}`}>
      <Text style={heading}>Welcome to Bridgr</Text>
      <Text style={paragraph}>
        Hi {displayName}, welcome to Bridgr. Your profile is live and brands
        can now discover you based on the quality of your contributions, not
        your follower count.
      </Text>
      <Text style={paragraph}>Start by:</Text>
      <Text style={paragraph}>
        1. Completing your creator profile
        <br />
        2. Browsing the product pool
        <br />
        3. Engaging with products that match your expertise
      </Text>
      <Link href={profileUrl} style={ctaButton(CREATOR_GREEN)}>
        Go to your dashboard
      </Link>
      <Text style={{ ...secondaryText, marginTop: "24px" }}>
        Your standing improves with every quality contribution. Reply to this
        email if you need help getting started.
      </Text>
    </EmailLayout>
  );
}
