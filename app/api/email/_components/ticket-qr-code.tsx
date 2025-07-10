
import { Body, Container, Head, Heading, Html, Preview, Text, Section, Hr, Link } from "@react-email/components"

interface TicketQRCodeEmailProps {
  email: string
  eventName: string
  eventDate: string
  eventVenue: string
  purchaseId: string
  qrCodeData: string
  customerName?: string
}

export const TicketQRCodeEmail = ({
  email,
  eventName,
  eventDate,
  eventVenue,
  purchaseId,
  customerName = "Raver",
}: TicketQRCodeEmailProps) => {
  return (
    <Html>
      <Head />
      <Preview>🎫 Your QR Code for {eventName} - Ready to rave!</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Text style={logo}>⚡ RAVE PLUG</Text>
            <Text style={headerSubtitle}>Your Ticket is Ready</Text>
          </Section>

          {/* Success Badge */}
          <Section style={successSection}>
            <Text style={successBadge}>🎫 TICKET CONFIRMED</Text>
          </Section>

          {/* Main Content */}
          <Heading style={h1}>You&apos;re all set, {customerName}! 🎵</Heading>

          <Text style={text}>
            Your ticket purchase is confirmed and your QR code is ready! Save this email or screenshot your QR code for
            easy entry at the event.
          </Text>

          {/* Event Details */}
          <Section style={eventSection}>
            <Heading style={h2}>🎵 Event Details</Heading>
            <div style={eventCard}>
              <Text style={eventTitle}>{eventName}</Text>
              <div style={eventDetails}>
                <Text style={eventDetail}>
                  📅 <strong>Date:</strong> {eventDate}
                </Text>
                <Text style={eventDetail}>
                  📍 <strong>Venue:</strong> {eventVenue}
                </Text>
                <Text style={eventDetail}>
                  🔢 <strong>Purchase ID:</strong> {purchaseId}
                </Text>
              </div>
            </div>
          </Section>

          {/* QR Code Section */}
          <Section style={qrSection}>
            <Heading style={h2}>📱 Your Entry QR Code</Heading>
            <div style={qrContainer}>
              <div style={qrCodeWrapper}>
                {/* QR Code Placeholder - In actual implementation, you'd generate this */}
                <div style={qrCodePlaceholder}>
                  <Text style={qrCodeText}>QR CODE</Text>
                  <Text style={qrCodeSubtext}>Scan at venue entrance</Text>
                </div>
              </div>
              <Text style={qrInstructions}>
                <strong>📲 How to use:</strong>
                <br />
                1. Save this email or take a screenshot
                <br />
                2. Show QR code at venue entrance
                <br />
                3. Our staff will scan for instant entry
                <br />
                4. Keep your phone charged! 🔋
              </Text>
            </div>
          </Section>

          {/* Important Info */}
          <Section style={importantSection}>
            <Heading style={h2}>⚠️ Important Information</Heading>
            <div style={infoGrid}>
              <div style={infoItem}>
                <Text style={infoTitle}>🚪 Entry Requirements</Text>
                <Text style={infoText}>
                  • Valid photo ID required
                  <br />• QR code (this email)
                  <br />• Age restrictions may apply
                </Text>
              </div>
              <div style={infoItem}>
                <Text style={infoTitle}>⏰ Arrival Tips</Text>
                <Text style={infoText}>
                  • Arrive early to avoid queues
                  <br />• Doors open 30 mins before
                  <br />• Check venue policies
                </Text>
              </div>
            </div>
          </Section>

          {/* Backup Options */}
          <Section style={backupSection}>
            <Heading style={h2}>🔄 Backup Options</Heading>
            <Text style={backupText}>
              If you have issues with your QR code at the venue, our staff can verify your ticket using:
            </Text>
            <div style={backupInfo}>
              <Text style={backupItem}>
                📧 <strong>Email:</strong> {email}
              </Text>
              <Text style={backupItem}>
                🔢 <strong>Purchase ID:</strong> {purchaseId}
              </Text>
              <Text style={backupItem}>
                📱 <strong>Support:</strong> +1 (555) RAVE-HELP
              </Text>
            </div>
          </Section>

          {/* Event Prep */}
          <Section style={prepSection}>
            <Heading style={h2}>🎉 Get Ready to Rave!</Heading>
            <Text style={text}>Make the most of your experience:</Text>
            <div style={prepGrid}>
              <Link href="https://raveplug.com/events/playlist" style={prepLink}>
                🎵 Event Playlist
              </Link>
              <Link href="https://raveplug.com/venue/info" style={prepLink}>
                📍 Venue Info
              </Link>
              <Link href="https://raveplug.com/events/schedule" style={prepLink}>
                ⏰ Event Schedule
              </Link>
              <Link href="https://raveplug.com/community" style={prepLink}>
                👥 Meet Ravers
              </Link>
            </div>
          </Section>

          {/* Emergency Contact */}
          <Section style={emergencySection}>
            <Heading style={h3}>🚨 Need Help at the Event?</Heading>
            <Text style={emergencyText}>If you need assistance during the event or have issues with entry:</Text>
            <Text style={emergencyContact}>
              📞 <strong>Event Hotline:</strong> +1 (555) RAVE-NOW
              <br />💬 <strong>Text Support:</strong> +1 (555) 728-3669
              <br />📧 <strong>Email:</strong> support@raveplugng.com
            </Text>
          </Section>

          <Hr style={hr} />

          {/* Social Sharing */}
          <Section style={socialSection}>
            <Heading style={h2}>📸 Share the Energy!</Heading>
            <Text style={socialText}>
              Tag us in your rave photos and stories! Use <strong>#RavePlug</strong> and{" "}
              <strong>#{eventName.replace(/\s+/g, "")}</strong>
            </Text>
            <Text style={socialLinks}>
              <Link href="https://instagram.com/raveplug" style={socialLink}>
                📷 Instagram
              </Link>{" "}
              •{" "}
              <Link href="https://twitter.com/raveplug" style={socialLink}>
                🐦 Twitter
              </Link>{" "}
              •{" "}
              <Link href="https://tiktok.com/@raveplug" style={socialLink}>
                🎵 TikTok
              </Link>
            </Text>
          </Section>

          {/* Footer */}
          <Section style={footer}>
            <Text style={footerText}>
              This is your official ticket confirmation. Keep this email safe!
              <br />
              Questions? Reply to this email or contact our support team.
            </Text>
            <Text style={footerLinks}>
              <Link href="https://raveplug.com/tickets" style={footerLink}>
                My Tickets
              </Link>{" "}
              •{" "}
              <Link href="https://raveplug.com/events" style={footerLink}>
                More Events
              </Link>{" "}
              •{" "}
              <Link href="https://raveplug.com/support" style={footerLink}>
                Support
              </Link>
            </Text>
            <Text style={copyright}>
              © 2024 Rave Plug. See you on the dance floor! 🕺💃
              <br />
              Ticket #{purchaseId}
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

export default TicketQRCodeEmail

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

const successSection = {
  textAlign: "center" as const,
  margin: "20px 0",
}

const successBadge = {
  backgroundColor: "#16a34a",
  color: "#ffffff",
  fontSize: "12px",
  fontWeight: "700",
  padding: "8px 16px",
  borderRadius: "20px",
  display: "inline-block",
  textTransform: "uppercase" as const,
  letterSpacing: "1px",
}

const h1 = {
  color: "#ffffff",
  fontSize: "24px",
  fontWeight: "700",
  lineHeight: "32px",
  margin: "0 0 20px",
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

const text = {
  color: "#e5e5e5",
  fontSize: "16px",
  lineHeight: "24px",
  margin: "0 0 20px",
}

const eventSection = {
  backgroundColor: "#111111",
  padding: "20px",
  borderRadius: "8px",
  border: "1px solid #333333",
  margin: "20px 0",
}

const eventCard = {
  backgroundColor: "#000000",
  padding: "16px",
  borderRadius: "8px",
  border: "1px solid #dc2626",
}

const eventTitle = {
  color: "#ffffff",
  fontSize: "20px",
  fontWeight: "700",
  margin: "0 0 12px",
  textAlign: "center" as const,
}

const eventDetails = {
  margin: "0",
}

const eventDetail = {
  color: "#e5e5e5",
  fontSize: "14px",
  margin: "0 0 8px",
  lineHeight: "20px",
}

const qrSection = {
  backgroundColor: "#0f0f0f",
  padding: "20px",
  borderRadius: "8px",
  border: "1px solid #dc2626",
  margin: "20px 0",
  textAlign: "center" as const,
}

const qrContainer = {
  margin: "0",
}

const qrCodeWrapper = {
  display: "flex",
  justifyContent: "center",
  marginBottom: "20px",
}

const qrCodePlaceholder = {
  width: "128px",
  height: "128px",
  backgroundColor: "#ffffff",
  border: "4px solid #dc2626",
  borderRadius: "8px",
  display: "flex",
  flexDirection: "column" as const,
  alignItems: "center",
  justifyContent: "center",
  margin: "0 auto",
}

const qrCodeText = {
  color: "#000000",
  fontSize: "14px",
  fontWeight: "700",
  margin: "0",
}

const qrCodeSubtext = {
  color: "#666666",
  fontSize: "10px",
  margin: "4px 0 0 0",
}

const qrInstructions = {
  color: "#fecaca",
  fontSize: "14px",
  lineHeight: "20px",
  margin: "0",
  textAlign: "left" as const,
}

const importantSection = {
  backgroundColor: "#111111",
  padding: "20px",
  borderRadius: "8px",
  border: "1px solid #333333",
  margin: "20px 0",
}

const infoGrid = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "16px",
  marginTop: "12px",
}

const infoItem = {
  backgroundColor: "#000000",
  padding: "12px",
  borderRadius: "6px",
  border: "1px solid #444444",
}

const infoTitle = {
  color: "#dc2626",
  fontSize: "14px",
  fontWeight: "600",
  margin: "0 0 8px",
}

const infoText = {
  color: "#d1d5db",
  fontSize: "12px",
  lineHeight: "18px",
  margin: "0",
}

const backupSection = {
  backgroundColor: "#1f2937",
  padding: "20px",
  borderRadius: "8px",
  border: "1px solid #dc2626",
  margin: "20px 0",
}

const backupText = {
  color: "#fecaca",
  fontSize: "14px",
  margin: "0 0 12px",
  lineHeight: "20px",
}

const backupInfo = {
  margin: "0",
}

const backupItem = {
  color: "#ffffff",
  fontSize: "14px",
  margin: "0 0 8px",
  lineHeight: "20px",
}

const prepSection = {
  backgroundColor: "#111111",
  padding: "20px",
  borderRadius: "8px",
  border: "1px solid #333333",
  margin: "20px 0",
}

const prepGrid = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "12px",
  marginTop: "12px",
}

const prepLink = {
  backgroundColor: "#dc2626",
  color: "#ffffff",
  fontSize: "14px",
  fontWeight: "500",
  textDecoration: "none",
  padding: "10px 16px",
  borderRadius: "6px",
  display: "block",
  textAlign: "center" as const,
}

const emergencySection = {
  backgroundColor: "#7f1d1d",
  padding: "16px",
  borderRadius: "8px",
  border: "1px solid #dc2626",
  margin: "20px 0",
}

const emergencyText = {
  color: "#fecaca",
  fontSize: "14px",
  margin: "0 0 12px",
  lineHeight: "20px",
}

const emergencyContact = {
  color: "#ffffff",
  fontSize: "14px",
  margin: "0",
  lineHeight: "22px",
}

const hr = {
  borderColor: "#333333",
  margin: "32px 0",
}

const socialSection = {
  backgroundColor: "#111111",
  padding: "20px",
  borderRadius: "8px",
  border: "1px solid #333333",
  margin: "20px 0",
  textAlign: "center" as const,
}

const socialText = {
  color: "#e5e5e5",
  fontSize: "14px",
  margin: "0 0 12px",
  lineHeight: "20px",
}

const socialLinks = {
  color: "#888888",
  fontSize: "14px",
  margin: "0",
}

const socialLink = {
  color: "#dc2626",
  textDecoration: "none",
  margin: "0 4px",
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

const footerLinks = {
  color: "#888888",
  fontSize: "12px",
  margin: "0 0 16px",
}

const footerLink = {
  color: "#dc2626",
  textDecoration: "none",
}

const copyright = {
  color: "#444444",
  fontSize: "11px",
  margin: "0",
  lineHeight: "16px",
}
