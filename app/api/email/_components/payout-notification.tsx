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

interface PayoutNotificationEmailProps {
  payoutId: string;
  amount: number;
  requestedAt: string;
  sellerName: string;
  sellerEmail: string;
  sellerId: string;
  accountName: string;
  accountNumber: string;
  bankName: string;
  recipientCode: string;
}

export const PayoutNotificationEmail = ({
  payoutId,
  amount,
  requestedAt,
  sellerName,
  sellerEmail,
  sellerId,
  accountName,
  accountNumber,
  bankName,
  recipientCode,
}: PayoutNotificationEmailProps) => {
  const formattedAmount = `₦${amount.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  return (
    <Html>
      <Head />
      <Preview>
        💰 New payout request from {sellerName} - {formattedAmount}
      </Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Text style={logo}>⚡ RAVE PLUG</Text>
            <Text style={headerSubtitle}>Payout Management System</Text>
          </Section>

          {/* Alert Badge */}
          <Section style={alertSection}>
            <Text style={alertBadge}>💰 NEW PAYOUT REQUEST</Text>
          </Section>

          {/* Main Heading */}
          <Heading style={h1}>Payout Request Received</Heading>

          {/* Amount Summary Section */}
          <Section style={amountSection}>
            <Text style={amountLabel}>Requested Amount</Text>
            <Text style={amountValue}>{formattedAmount}</Text>
            <Text style={requestDate}>{requestedAt}</Text>
          </Section>

          {/* Seller Information Section */}
          <Section style={sellerSection}>
            <Heading style={h2}>👤 Seller Information</Heading>
            <div style={infoGrid}>
              <div style={infoRow}>
                <Text style={infoLabel}>Full Name:</Text>
                <Text style={infoValue}>{sellerName}</Text>
              </div>
              <div style={infoRow}>
                <Text style={infoLabel}>Email Address:</Text>
                <Text style={infoValue}>
                  <Link href={`mailto:${sellerEmail}`} style={emailLink}>
                    {sellerEmail}
                  </Link>
                </Text>
              </div>
              <div style={infoRow}>
                <Text style={infoLabel}>User ID:</Text>
                <Text style={infoValue}>{sellerId}</Text>
              </div>
            </div>
          </Section>

          {/* Bank Details Section - Highlighted */}
          <Section style={bankDetailsSection}>
            <Heading style={h2}>🏦 Bank Account Details</Heading>
            <div style={bankDetailsBox}>
              <div style={bankDetailRow}>
                <Text style={bankLabel}>Account Name:</Text>
                <Text style={bankValue}>{accountName}</Text>
              </div>
              <Hr style={divider} />
              <div style={bankDetailRow}>
                <Text style={bankLabel}>Account Number:</Text>
                <Text style={bankValue}>{accountNumber}</Text>
              </div>
              <Hr style={divider} />
              <div style={bankDetailRow}>
                <Text style={bankLabel}>Bank Name:</Text>
                <Text style={bankValue}>{bankName}</Text>
              </div>
              <Hr style={divider} />
              <div style={bankDetailRow}>
                <Text style={bankLabel}>Recipient Code:</Text>
                <Text style={recipientCodeValue}>{recipientCode}</Text>
              </div>
            </div>
          </Section>

          {/* Quick Actions Section */}
          <Section style={actionsSection}>
            <Heading style={h2}>⚡ Quick Actions</Heading>
            <div style={actionsGrid}>
              <Link
                href={`mailto:${sellerEmail}?subject=Regarding Your Payout Request - ${formattedAmount}`}
                style={actionButton}
              >
                📧 Contact Seller
              </Link>
            </div>
          </Section>

          {/* Important Notes */}
          <Section style={notesSection}>
            <Heading style={h3}>⚠️ Important Notes</Heading>
            <ul style={notesList}>
              <li style={notesItem}>
                Verify seller identity and account ownership before processing
                payment
              </li>
              <li style={notesItem}>
                Ensure the payout amount matches available seller balance
              </li>
              <li style={notesItem}>
                Update payout status in the system after completing the transfer
              </li>
              <li style={notesItem}>
                Seller will receive email confirmation once payout is processed
              </li>
            </ul>
          </Section>

          <Hr style={finalDivider} />

          {/* Footer */}
          <Section style={footer}>
            <Text style={footerText}>
              Payout ID: <span style={footerBold}>{payoutId}</span>
            </Text>
            <Text style={footerText}>
              This is an automated notification from Rave Plug Payout System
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

export default PayoutNotificationEmail;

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

const alertSection = {
  textAlign: "center" as const,
  marginBottom: "20px",
};

const alertBadge = {
  display: "inline-block",
  backgroundColor: "#dc2626",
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
  margin: "30px 0",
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

const amountSection = {
  textAlign: "center" as const,
  backgroundColor: "#1a1a1a",
  padding: "30px 20px",
  borderRadius: "12px",
  marginBottom: "30px",
  border: "2px solid #dc2626",
};

const amountLabel = {
  color: "#888888",
  fontSize: "14px",
  margin: "0 0 8px 0",
  textTransform: "uppercase" as const,
  letterSpacing: "1px",
} as const;

const amountValue = {
  color: "#dc2626",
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

const sellerSection = {
  backgroundColor: "#1a1a1a",
  padding: "24px",
  borderRadius: "12px",
  marginBottom: "20px",
  border: "1px solid #333333",
};

const infoGrid = {
  marginTop: "12px",
};

const infoRow = {
  marginBottom: "16px",
};

const infoLabel = {
  color: "#888888",
  fontSize: "13px",
  margin: "0 0 4px 0",
  textTransform: "uppercase" as const,
  letterSpacing: "0.5px",
} as const;

const infoValue = {
  color: "#ffffff",
  fontSize: "16px",
  margin: "0",
  fontWeight: "500",
} as const;

const emailLink = {
  color: "#dc2626",
  textDecoration: "none",
} as const;

const bankDetailsSection = {
  backgroundColor: "#1a1a1a",
  padding: "24px",
  borderRadius: "12px",
  marginBottom: "20px",
  border: "2px solid #dc2626",
};

const bankDetailsBox = {
  marginTop: "12px",
};

const bankDetailRow = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "12px 0",
};

const bankLabel = {
  color: "#888888",
  fontSize: "14px",
  margin: "0",
  fontWeight: "500",
} as const;

const bankValue = {
  color: "#ffffff",
  fontSize: "16px",
  margin: "0",
  fontWeight: "600",
} as const;

const recipientCodeValue = {
  color: "#dc2626",
  fontSize: "14px",
  margin: "0",
  fontFamily: "monospace",
  fontWeight: "600",
} as const;

const divider = {
  borderColor: "#333333",
  margin: "0",
};

const actionsSection = {
  backgroundColor: "#1a1a1a",
  padding: "24px",
  borderRadius: "12px",
  marginBottom: "20px",
  border: "1px solid #333333",
};

const actionsGrid = {
  marginTop: "12px",
  textAlign: "center" as const,
};

const actionButton = {
  display: "inline-block",
  backgroundColor: "#dc2626",
  color: "#ffffff",
  padding: "12px 32px",
  borderRadius: "8px",
  textDecoration: "none",
  fontSize: "14px",
  fontWeight: "600",
  margin: "8px",
} as const;

const notesSection = {
  backgroundColor: "#1a1a1a",
  padding: "24px",
  borderRadius: "12px",
  marginBottom: "20px",
  border: "1px solid #fbbf24",
};

const notesList = {
  color: "#e5e5e5",
  fontSize: "14px",
  lineHeight: "1.6",
  margin: "0",
  paddingLeft: "20px",
} as const;

const notesItem = {
  marginBottom: "8px",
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
