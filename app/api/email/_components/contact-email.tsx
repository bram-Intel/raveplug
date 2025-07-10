
import { Body, Container, Head, Heading, Html, Preview, Text, Section, Hr, Link } from "@react-email/components"

interface ContactFormEmailProps {
  fullName: string
  email: string
  subject: string
  message: string
  submittedAt?: string
}

export const ContactFormEmail = ({ fullName, email, subject, message, submittedAt }: ContactFormEmailProps) => {
  const currentTime =
    submittedAt ||
    new Date().toLocaleString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short",
    })

  return (
    <Html>
      <Head />
      <Preview>
        🎧 New contact form submission from {fullName} - {subject}
      </Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Text style={logo}>⚡ RAVE PLUG</Text>
            <Text style={headerSubtitle}>Customer Support Portal</Text>
          </Section>

          {/* Alert Badge */}
          <Section style={alertSection}>
            <Text style={alertBadge}>🚨 NEW CONTACT FORM SUBMISSION</Text>
          </Section>

          {/* Main Heading */}
          <Heading style={h1}>New Support Request</Heading>

          {/* Customer Info Section */}
          <Section style={customerSection}>
            <Heading style={h2}>👤 Customer Information</Heading>
            <div style={infoGrid}>
              <div style={infoRow}>
                <Text style={infoLabel}>Full Name:</Text>
                <Text style={infoValue}>{fullName}</Text>
              </div>
              <div style={infoRow}>
                <Text style={infoLabel}>Email Address:</Text>
                <Text style={infoValue}>
                  <Link href={`mailto:${email}`} style={emailLink}>
                    {email}
                  </Link>
                </Text>
              </div>
              <div style={infoRow}>
                <Text style={infoLabel}>Submitted:</Text>
                <Text style={infoValue}>{currentTime}</Text>
              </div>
            </div>
          </Section>

          {/* Subject Section */}
          <Section style={subjectSection}>
            <Heading style={h2}>📋 Subject</Heading>
            <Text style={subjectText}>{subject}</Text>
          </Section>

          {/* Message Section */}
          <Section style={messageSection}>
            <Heading style={h2}>💬 Message</Heading>
            <div style={messageBox}>
              <Text style={messageText}>{message}</Text>
            </div>
          </Section>

          <Hr style={hr} />

          {/* Quick Actions */}
          <Section style={actionsSection}>
            <Heading style={h2}>⚡ Quick Actions</Heading>
            <div style={actionButtons}>
              <Link href={`mailto:${email}?subject=Re: ${subject}`} style={actionButton}>
                📧 Reply to Customer
              </Link>
            </div>
          </Section>

          {/* Priority Assessment */}
          <Section style={prioritySection}>
            <Heading style={h3}>🎯 Priority Assessment</Heading>
            <Text style={priorityText}>
              <strong>Auto-detected keywords:</strong>
              <br />
              {getPriorityKeywords(subject, message).length > 0 ? (
                <span style={keywordList}>
                  {getPriorityKeywords(subject, message).map((keyword, index) => (
                    <span key={index} style={keyword.priority === "high" ? highPriorityKeyword : normalKeyword}>
                      {keyword.word}
                      {index < getPriorityKeywords(subject, message).length - 1 ? ", " : ""}
                    </span>
                  ))}
                </span>
              ) : (
                <span style={normalText}>No priority keywords detected - Standard priority</span>
              )}
            </Text>
          </Section>

          <Hr style={hr} />

          {/* Footer */}
          <Section style={footer}>
            <Text style={footerText}>
              This email was automatically generated from the Rave Plug contact form.
              <br />
              Response time goal: <strong>2 hours</strong> for high priority, <strong>24 hours</strong> for standard.
            </Text>
            <Text style={copyright}>© 2024 Rave Plug Support Team</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

// Helper function to detect priority keywords
function getPriorityKeywords(subject: string, message: string) {
  const text = `${subject} ${message}`.toLowerCase()
  const keywords = [
    // High priority keywords
    { word: "urgent", priority: "high" },
    { word: "emergency", priority: "high" },
    { word: "refund", priority: "high" },
    { word: "cancelled", priority: "high" },
    { word: "payment", priority: "high" },
    { word: "ticket", priority: "high" },
    { word: "event", priority: "high" },
    { word: "problem", priority: "high" },
    { word: "issue", priority: "high" },
    { word: "error", priority: "high" },
    { word: "bug", priority: "high" },
    { word: "broken", priority: "high" },
    // Normal priority keywords
    { word: "question", priority: "normal" },
    { word: "help", priority: "normal" },
    { word: "support", priority: "normal" },
    { word: "information", priority: "normal" },
    { word: "inquiry", priority: "normal" },
  ]

  return keywords.filter((keyword) => text.includes(keyword.word))
}

export default ContactFormEmail

// Styles
const main = {
  backgroundColor: "#000000",
  margin: "0 auto",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
}

const container = {
  margin: "auto",
  padding: "20px",
  maxWidth: "600px",
}

const header = {
  textAlign: "center" as const,
  marginBottom: "20px",
  padding: "20px",
  background: "linear-gradient(135deg, #dc2626 0%, #991b1b 100%)",
  borderRadius: "12px",
}

const logo = {
  color: "#ffffff",
  fontSize: "28px",
  fontWeight: "900",
  margin: "0",
  letterSpacing: "2px",
}

const headerSubtitle = {
  color: "#fecaca",
  fontSize: "14px",
  margin: "8px 0 0 0",
  fontWeight: "500",
}

const alertSection = {
  textAlign: "center" as const,
  margin: "20px 0",
}

const alertBadge = {
  backgroundColor: "#dc2626",
  color: "#ffffff",
  fontSize: "12px",
  fontWeight: "700",
  padding: "8px 16px",
  borderRadius: "20px",
  display: "inline-block",
  textTransform: "uppercase" as const,
  letterSpacing: "1px",
  border: "2px solid #ffffff",
}

const h1 = {
  color: "#ffffff",
  fontSize: "24px",
  fontWeight: "700",
  lineHeight: "32px",
  margin: "0 0 24px",
  textAlign: "center" as const,
}

const h2 = {
  color: "#dc2626",
  fontSize: "18px",
  fontWeight: "600",
  lineHeight: "24px",
  margin: "0 0 12px",
}

const h3 = {
  color: "#dc2626",
  fontSize: "16px",
  fontWeight: "600",
  lineHeight: "22px",
  margin: "0 0 8px",
}

const customerSection = {
  backgroundColor: "#111111",
  padding: "20px",
  borderRadius: "8px",
  border: "1px solid #333333",
  margin: "20px 0",
}

const infoGrid = {
  margin: "0",
}

const infoRow = {
  display: "flex",
  marginBottom: "12px",
  alignItems: "flex-start",
}

const infoLabel = {
  color: "#888888",
  fontSize: "14px",
  fontWeight: "600",
  margin: "0",
  minWidth: "120px",
  display: "inline-block",
}

const infoValue = {
  color: "#ffffff",
  fontSize: "14px",
  margin: "0",
  flex: "1",
}

const emailLink = {
  color: "#dc2626",
  textDecoration: "none",
  fontWeight: "600",
}

const subjectSection = {
  backgroundColor: "#0f0f0f",
  padding: "20px",
  borderRadius: "8px",
  border: "1px solid #dc2626",
  margin: "20px 0",
}

const subjectText = {
  color: "#ffffff",
  fontSize: "16px",
  fontWeight: "600",
  margin: "0",
  lineHeight: "24px",
}

const messageSection = {
  backgroundColor: "#111111",
  padding: "20px",
  borderRadius: "8px",
  border: "1px solid #333333",
  margin: "20px 0",
}

const messageBox = {
  backgroundColor: "#000000",
  padding: "16px",
  borderRadius: "6px",
  border: "1px solid #444444",
}

const messageText = {
  color: "#e5e5e5",
  fontSize: "14px",
  lineHeight: "22px",
  margin: "0",
  whiteSpace: "pre-wrap" as const,
}

const hr = {
  borderColor: "#333333",
  margin: "32px 0",
}

const actionsSection = {
  backgroundColor: "#0f0f0f",
  padding: "20px",
  borderRadius: "8px",
  border: "1px solid #dc2626",
  margin: "20px 0",
}

const actionButtons = {
  display: "flex",
  gap: "12px",
  flexWrap: "wrap" as const,
}

const actionButton = {
  backgroundColor: "#dc2626",
  color: "#ffffff",
  fontSize: "14px",
  fontWeight: "600",
  textDecoration: "none",
  padding: "12px 20px",
  borderRadius: "6px",
  display: "inline-block",
  textAlign: "center" as const,
}

const prioritySection = {
  backgroundColor: "#111111",
  padding: "16px",
  borderRadius: "8px",
  border: "1px solid #333333",
  margin: "20px 0",
}

const priorityText = {
  color: "#e5e5e5",
  fontSize: "13px",
  margin: "0",
  lineHeight: "20px",
}

const keywordList = {
  display: "block",
  marginTop: "8px",
}

const highPriorityKeyword = {
  backgroundColor: "#dc2626",
  color: "#ffffff",
  padding: "2px 6px",
  borderRadius: "4px",
  fontSize: "12px",
  fontWeight: "600",
  textTransform: "uppercase" as const,
}

const normalKeyword = {
  backgroundColor: "#374151",
  color: "#d1d5db",
  padding: "2px 6px",
  borderRadius: "4px",
  fontSize: "12px",
}

const normalText = {
  color: "#9ca3af",
}

const footer = {
  textAlign: "center" as const,
  marginTop: "32px",
  padding: "20px 0",
  borderTop: "1px solid #333333",
}

const footerText = {
  color: "#888888",
  fontSize: "12px",
  margin: "0 0 12px",
  lineHeight: "18px",
}

const copyright = {
  color: "#444444",
  fontSize: "11px",
  margin: "0",
}
