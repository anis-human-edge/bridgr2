import {
  Body,
  Container,
  Head,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";

export const BRAND_RED = "#c03b1b";
export const CREATOR_GREEN = "#1c5c3f";
export const AI_PURPLE = "#3d3075";
export const MANAGER_AMBER = "#c49a3c";
export const BG_CREAM = "#faf8f5";
export const TEXT_DARK = "#1a1a1a";
export const TEXT_SECONDARY = "#555555";
export const BORDER_COLOR = "#e5e2dd";

export function EmailLayout({
  preview,
  children,
  showUnsubscribe = true,
}: {
  preview: string;
  children: React.ReactNode;
  showUnsubscribe?: boolean;
}) {
  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={body}>
        <Container style={container}>
          <Section style={header}>
            <Text style={logo}>Bridgr</Text>
          </Section>
          <Section style={content}>{children}</Section>
          <Hr style={divider} />
          <Section style={footer}>
            <Text style={footerText}>
              Bridgr, London, United Kingdom
            </Text>
            {showUnsubscribe && (
              <Text style={footerText}>
                <Link
                  href="{{unsubscribe_url}}"
                  style={footerLink}
                >
                  Unsubscribe
                </Link>
              </Text>
            )}
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export const heading: React.CSSProperties = {
  fontSize: "24px",
  fontWeight: "700",
  color: TEXT_DARK,
  margin: "0 0 16px",
  fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
};

export const paragraph: React.CSSProperties = {
  fontSize: "16px",
  lineHeight: "24px",
  color: TEXT_DARK,
  margin: "0 0 16px",
  fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
};

export const secondaryText: React.CSSProperties = {
  fontSize: "14px",
  lineHeight: "20px",
  color: TEXT_SECONDARY,
  margin: "0 0 16px",
  fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
};

export function ctaButton(bgColor: string): React.CSSProperties {
  return {
    display: "inline-block",
    backgroundColor: bgColor,
    color: "#ffffff",
    fontSize: "16px",
    fontWeight: "600",
    textDecoration: "none",
    padding: "12px 32px",
    borderRadius: "8px",
    fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
  };
}

export const infoBox: React.CSSProperties = {
  backgroundColor: "#f0ede8",
  borderRadius: "8px",
  padding: "16px",
  margin: "0 0 16px",
};

const body: React.CSSProperties = {
  backgroundColor: BG_CREAM,
  fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
  margin: "0",
  padding: "0",
};

const container: React.CSSProperties = {
  maxWidth: "560px",
  margin: "0 auto",
  padding: "40px 20px",
};

const header: React.CSSProperties = {
  textAlign: "center" as const,
  marginBottom: "32px",
};

const logo: React.CSSProperties = {
  fontSize: "28px",
  fontWeight: "800",
  color: TEXT_DARK,
  margin: "0",
  fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
  letterSpacing: "-0.5px",
};

const content: React.CSSProperties = {
  backgroundColor: "#ffffff",
  borderRadius: "12px",
  padding: "32px",
  border: `1px solid ${BORDER_COLOR}`,
};

const divider: React.CSSProperties = {
  borderColor: BORDER_COLOR,
  margin: "32px 0",
};

const footer: React.CSSProperties = {
  textAlign: "center" as const,
};

const footerText: React.CSSProperties = {
  fontSize: "12px",
  color: TEXT_SECONDARY,
  margin: "0 0 8px",
  fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
};

const footerLink: React.CSSProperties = {
  color: TEXT_SECONDARY,
  textDecoration: "underline",
};
