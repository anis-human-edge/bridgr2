import { Link, Text } from "@react-email/components";
import * as React from "react";
import {
  AI_PURPLE,
  EmailLayout,
  ctaButton,
  heading,
  paragraph,
  secondaryText,
} from "./components/layout";

type Props = {
  productName: string;
  reportUrl: string;
};

export default function ReportReadyEmail({
  productName = "Product Name",
  reportUrl = "https://bridgr.co/brand/products/example/report",
}: Props) {
  return (
    <EmailLayout preview={`Intelligence report ready for ${productName}`}>
      <Text style={heading}>Your intelligence report is ready</Text>
      <Text style={paragraph}>
        The AI audit for <strong>{productName}</strong> is complete. Your
        report includes market positioning, competitor analysis, keyword
        opportunities, and creator fit data.
      </Text>
      <Text style={paragraph}>
        This report is generated from live market data and real creator
        engagement signals. Use it to refine your launch strategy.
      </Text>
      <Link href={reportUrl} style={ctaButton(AI_PURPLE)}>
        View your report
      </Link>
      <Text style={{ ...secondaryText, marginTop: "24px" }}>
        Reports update with each cycle. Check back after the next audit stage
        for refreshed data.
      </Text>
    </EmailLayout>
  );
}
