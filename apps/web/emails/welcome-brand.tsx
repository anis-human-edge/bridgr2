import { Link, Text } from "@react-email/components";
import * as React from "react";
import {
  BRAND_RED,
  EmailLayout,
  ctaButton,
  heading,
  paragraph,
  secondaryText,
} from "./components/layout";

type Props = {
  companyName: string;
  dashboardUrl: string;
};

export default function WelcomeBrandEmail({
  companyName = "Your Company",
  dashboardUrl = "https://bridgr.co/brand/dashboard",
}: Props) {
  return (
    <EmailLayout preview={`Welcome to Bridgr, ${companyName}`}>
      <Text style={heading}>Welcome to Bridgr</Text>
      <Text style={paragraph}>
        {companyName} is now on Bridgr. You have access to AI-powered market
        intelligence and a network of local creators ready to give your products
        real feedback.
      </Text>
      <Text style={paragraph}>Here is what to do next:</Text>
      <Text style={paragraph}>
        1. Complete your brand profile
        <br />
        2. Add your first product
        <br />
        3. Explore the creator network
      </Text>
      <Link href={dashboardUrl} style={ctaButton(BRAND_RED)}>
        Go to your dashboard
      </Link>
      <Text style={{ ...secondaryText, marginTop: "24px" }}>
        If you have questions, reply to this email. We read every message.
      </Text>
    </EmailLayout>
  );
}
