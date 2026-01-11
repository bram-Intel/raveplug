import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
  Section,
  Hr,
  Link,
} from "@react-email/components";

interface PayoutConfirmationEmailProps {
  sellerName: string;
  amount: number;
  requestedAt: string;
  accountName: string;
  accountNumber: string;
  bankName: string;
  payoutId: string;
}

export const PayoutConfirmationEmail = ({
  sellerName,
  amount,
  requestedAt,
  accountName,
  accountNumber,
  bankName,
  payoutId,
}: PayoutConfirmationEmailProps) => {
  const formattedAmount = `₦${amount.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  // Mask account number for security (show last 4 digits)
  const maskedAccountNumber =
    accountNumber.length > 4
      ? `****${accountNumber.slice(-4)}`
      : accountNumber;

  return (
    <Html>
      <Head />
      <Preview>
        🎉 Your payout request of {formattedAmount} has been received!
      </Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Text style={logo}>⚡ RAVE PLUG</Text>
            <Text style={headerSubtitle}>Seller Payouts</Text>
          </Section>

          {/* Success Badge */}
          <Section style={successSection}>
            <Text style={successBadge}>🎉 PAYOUT REQUEST RECEIVED</Text>
          </Section>

          {/* Main Heading */}
          <Heading style={h1}>Hello {sellerName}!</Heading>

          {/* Introduction Text */}
          <Text style={bodyText}>
            We&apos;ve received your payout request and our team is processing it.
            Your funds will be transferred to your bank account shortly.
          </Text>

          {/* Amount Summary */}
          <Section style={amountSection}>
            <Text style={amountLabel}>Payout Amount</Text>
            <Text style={amountValue}>{formattedAmount}</Text>
            <Text style={requestDate}>Requested: {requestedAt}</Text>
          </Section>

          {/* Bank Account Details */}
          <Section style={detailsSection}>
            <Heading style={h2}>💳 Bank Account</Heading>
            <div style={detailsGrid}>
              <div style={detailRow}>
                <Text style={detailLabel}>Account Name:</Text>
                <Text style={detailValue}>{accountName}</Text>
              </div>
              <Hr style={divider} />
              <div style={detailRow}>
                <Text style={detailLabel}>Account Number:</Text>
                <Text style={detailValue}>{maskedAccountNumber}</Text>
              </div>
              <Hr style={divider} />
              <div style={detailRow}>
                <Text style={detailLabel}>Bank:</Text>
                <Text style={detailValue}>{bankName}</Text>
              </div>
            </div>
          </Section>

          {/* What Happens Next Section */}
          <Section style={timelineSection}>
            <Heading style={h2}>⏳ What Happens Next?</Heading>
            <div style={timelineSteps}>
              <div style={timelineStep}>
                <Text style={stepNumber}>1</Text>
                <div style={stepContent}>
                  <Text style={stepTitle}>Review & Verification</Text>
                  <Text style={stepDescription}>
                    Our team reviews your payout request and verifies your
                    account details.
                  </Text>
                </div>
              </div>

              <div style={timelineStep}>
                <Text style={stepNumber}>2</Text>
                <div style={stepContent}>
                  <Text style={stepTitle}>Bank Transfer</Text>
                  <Text style={stepDescription}>
                    We initiate the transfer to your bank account. This usually
                    takes a few hours.
                  </Text>
                </div>
              </div>

              <div style={timelineStep}>
                <Text style={stepNumber}>3</Text>
                <div style={stepContent}>
                  <Text style={stepTitle}>Confirmation</Text>
                  <Text style={stepDescription}>
                    You&apos;ll receive another email once the transfer is complete
                    and funds are in your account.
                  </Text>
                </div>
              </div>
            </div>

            <Section style={estimateBox}>
              <Text style={estimateText}>
                <span style={estimateLabel}>⏱️ Estimated Timeline:</span>{" "}
                24-48 hours
              </Text>
            </Section>
          </Section>

          {/* Important Information */}
          <Section style={infoSection}>
            <Heading style={h3}>📋 Important Information</Heading>
            <ul style={infoList}>
              <li style={infoItem}>
                Payouts are processed during business hours (Mon-Fri, 9AM-5PM
                WAT)
              </li>
              <li style={infoItem}>
                You&apos;ll receive an email confirmation once the transfer is
                complete
              </li>
              <li style={infoItem}>
                If you don&apos;t receive your payout within 48 hours, please
                contact support
              </li>
              <li style={infoItem}>
                Keep this email for your records (Payout ID: {payoutId})
              </li>
            </ul>
          </Section>

          {/* Support Section */}
          <Section style={supportSection}>
            <Heading style={h3}>Need Help?</Heading>
            <Text style={supportText}>
              If you have any questions or concerns about your payout, our
              support team is here to help.
            </Text>
            <Link href="mailto:support@raveplugng.com" style={supportButton}>
              📧 Contact Support
            </Link>
          </Section>

          <Hr style={finalDivider} />

          {/* Footer */}
          <Section style={footer}>
            <Text style={footerText}>
              Payout Reference: <span style={footerBold}>{payoutId}</span>
            </Text>
            <Text style={footerText}>
              This is an automated confirmation from Rave Plug
            </Text>
            <Text style={footerText}>
              Visit{" "}
              <Link href="https://raveplugng.com" style={footerLink}>
                raveplugng.com
              </Link>{" "}
              to manage your account
            </Text>
            <Text style={footerText}>
              © {new Date().getFullYear()} Rave Plug. All rights reserved.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};

export default PayoutConfirmationEmail;

// Styles
const main = {
  backgroundColor: "#000000",
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Ubuntu, sans-serif',
  padding: "20px 0",
} as const;

const container = {
  backgroundColor: "#000000",
  maxWidth: "600px",
  margin: "0 auto",
  padding: "20px",
} as const;

const header = {
  textAlign: "center" as const,
  marginBottom: "30px",
};

const logo = {
  fontSize: "32px",
  fontWeight: "700",
  color: "#ffffff",
  margin: "0 0 8px 0",
  letterSpacing: "2px",
} as const;

const headerSubtitle = {
  fontSize: "14px",
  color: "#888888",
  margin: "0",
  textTransform: "uppercase" as const,
  letterSpacing: "1px",
} as const;

const successSection = {
  textAlign: "center" as const,
  marginBottom: "20px",
};

const successBadge = {
  display: "inline-block",
  backgroundColor: "#16a34a",
  color: "#ffffff",
  padding: "10px 24px",
  borderRadius: "8px",
  fontSize: "14px",
  fontWeight: "700",
  margin: "0",
  letterSpacing: "1px",
} as const;

const h1 = {
  color: "#ffffff",
  fontSize: "28px",
  fontWeight: "700",
  textAlign: "center" as const,
  margin: "30px 0 20px 0",
} as const;

const h2 = {
  color: "#ffffff",
  fontSize: "20px",
  fontWeight: "600",
  margin: "0 0 16px 0",
} as const;

const h3 = {
  color: "#ffffff",
  fontSize: "18px",
  fontWeight: "600",
  margin: "0 0 12px 0",
} as const;

const bodyText = {
  color: "#e5e5e5",
  fontSize: "16px",
  lineHeight: "1.6",
  textAlign: "center" as const,
  margin: "0 0 30px 0",
} as const;

const amountSection = {
  textAlign: "center" as const,
  backgroundColor: "#1a1a1a",
  padding: "30px 20px",
  borderRadius: "12px",
  marginBottom: "30px",
  border: "2px solid #16a34a",
};

const amountLabel = {
  color: "#888888",
  fontSize: "14px",
  margin: "0 0 8px 0",
  textTransform: "uppercase" as const,
  letterSpacing: "1px",
} as const;

const amountValue = {
  color: "#16a34a",
  fontSize: "48px",
  fontWeight: "700",
  margin: "0",
  lineHeight: "1.2",
} as const;

const requestDate = {
  color: "#e5e5e5",
  fontSize: "14px",
  margin: "8px 0 0 0",
} as const;

const detailsSection = {
  backgroundColor: "#1a1a1a",
  padding: "24px",
  borderRadius: "12px",
  marginBottom: "20px",
  border: "1px solid #333333",
};

const detailsGrid = {
  marginTop: "12px",
};

const detailRow = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "12px 0",
};

const detailLabel = {
  color: "#888888",
  fontSize: "14px",
  margin: "0",
  fontWeight: "500",
} as const;

const detailValue = {
  color: "#ffffff",
  fontSize: "16px",
  margin: "0",
  fontWeight: "600",
} as const;

const divider = {
  borderColor: "#333333",
  margin: "0",
};

const timelineSection = {
  backgroundColor: "#1a1a1a",
  padding: "24px",
  borderRadius: "12px",
  marginBottom: "20px",
  border: "1px solid #333333",
};

const timelineSteps = {
  marginTop: "16px",
};

const timelineStep = {
  display: "flex",
  alignItems: "flex-start",
  marginBottom: "20px",
};

const stepNumber = {
  backgroundColor: "#dc2626",
  color: "#ffffff",
  fontSize: "16px",
  fontWeight: "700",
  width: "32px",
  height: "32px",
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  marginRight: "16px",
  flexShrink: "0",
} as const;

const stepContent = {
  flex: "1",
};

const stepTitle = {
  color: "#ffffff",
  fontSize: "16px",
  fontWeight: "600",
  margin: "0 0 4px 0",
} as const;

const stepDescription = {
  color: "#e5e5e5",
  fontSize: "14px",
  margin: "0",
  lineHeight: "1.5",
} as const;

const estimateBox = {
  backgroundColor: "#dc2626",
  padding: "16px",
  borderRadius: "8px",
  textAlign: "center" as const,
  marginTop: "20px",
};

const estimateText = {
  color: "#ffffff",
  fontSize: "16px",
  margin: "0",
  fontWeight: "600",
} as const;

const estimateLabel = {
  fontWeight: "700",
} as const;

const infoSection = {
  backgroundColor: "#1a1a1a",
  padding: "24px",
  borderRadius: "12px",
  marginBottom: "20px",
  border: "1px solid #333333",
};

const infoList = {
  color: "#e5e5e5",
  fontSize: "14px",
  lineHeight: "1.6",
  margin: "0",
  paddingLeft: "20px",
} as const;

const infoItem = {
  marginBottom: "8px",
} as const;

const supportSection = {
  backgroundColor: "#1a1a1a",
  padding: "24px",
  borderRadius: "12px",
  marginBottom: "20px",
  border: "1px solid #333333",
  textAlign: "center" as const,
};

const supportText = {
  color: "#e5e5e5",
  fontSize: "14px",
  lineHeight: "1.6",
  margin: "0 0 16px 0",
} as const;

const supportButton = {
  display: "inline-block",
  backgroundColor: "#dc2626",
  color: "#ffffff",
  padding: "12px 32px",
  borderRadius: "8px",
  textDecoration: "none",
  fontSize: "14px",
  fontWeight: "600",
} as const;

const finalDivider = {
  borderColor: "#333333",
  margin: "30px 0",
};

const footer = {
  textAlign: "center" as const,
  marginTop: "30px",
};

const footerText = {
  color: "#888888",
  fontSize: "12px",
  margin: "8px 0",
  lineHeight: "1.5",
} as const;

const footerBold = {
  color: "#ffffff",
  fontWeight: "600",
} as const;

const footerLink = {
  color: "#dc2626",
  textDecoration: "none",
} as const;
