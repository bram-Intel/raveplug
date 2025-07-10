
import { Body, Container, Head, Heading, Html, Preview, Text, Section,  Link } from "@react-email/components"

interface ServiceRequestEmailProps {
  name: string
  phone: string
  email: string
  service: string
  event: string
  submittedAt?: string
}

export const ServiceRequestEmail = ({ name, phone, email, service, event, submittedAt }: ServiceRequestEmailProps) => {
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
        🎛️ New service request from {name} - {service} for {event}
      </Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Text style={logo}>⚡ RAVE PLUG</Text>
            <Text style={headerSubtitle}>Services Department</Text>
          </Section>

          {/* Alert Badge */}
          <Section style={alertSection}>
            <Text style={alertBadge}>🎛️ NEW SERVICE REQUEST</Text>
          </Section>

          {/* Main Heading */}
          <Heading style={h1}>Service Request Received</Heading>

          {/* Service Overview */}
          <Section style={overviewSection}>
            <div style={serviceHighlight}>
              <Text style={serviceTitle}>🎯 {service}</Text>
              <Text style={eventTitle}>📅 For Event: {event}</Text>
            </div>
          </Section>

          {/* Client Information */}
          <Section style={clientSection}>
            <Heading style={h2}>👤 Client Information</Heading>
            <div style={infoGrid}>
              <div style={infoRow}>
                <Text style={infoLabel}>Full Name:</Text>
                <Text style={infoValue}>{name}</Text>
              </div>
              <div style={infoRow}>
                <Text style={infoLabel}>Email:</Text>
                <Text style={infoValue}>
                  <Link href={`mailto:${email}`} style={emailLink}>
                    {email}
                  </Link>
                </Text>
              </div>
              <div style={infoRow}>
                <Text style={infoLabel}>Phone:</Text>
                <Text style={infoValue}>
                  <Link href={`tel:${phone}`} style={phoneLink}>
                    {phone}
                  </Link>
                </Text>
              </div>
              <div style={infoRow}>
                <Text style={infoLabel}>Submitted:</Text>
                <Text style={infoValue}>{currentTime}</Text>
              </div>
            </div>
          </Section>

          {/* Service Details */}
          <Section style={serviceSection}>
            <Heading style={h2}>🎵 Service Details</Heading>
            <div style={serviceCard}>
              <div style={serviceRow}>
                <Text style={serviceLabel}>Service Type:</Text>
                <Text style={serviceValue}>{service}</Text>
              </div>
              <div style={serviceRow}>
                <Text style={serviceLabel}>Event/Venue:</Text>
                <Text style={serviceValue}>{event}</Text>
              </div>
              <div style={serviceRow}>
                <Text style={serviceLabel}>Priority Level:</Text>
                <Text style={priorityBadge}>{getServicePriority(service)}</Text>
              </div>
              <div style={serviceRow}>
                <Text style={serviceLabel}>Estimated Response:</Text>
                <Text style={responseTime}>{getResponseTime(service)}</Text>
              </div>
            </div>
          </Section>

          {/* Quick Actions */}
          <Section style={actionsSection}>
            <Heading style={h2}>⚡ Quick Actions</Heading>
            <div style={actionGrid}>
              <Link href={`mailto:${email}?subject=Re: ${service} Service Request`} style={actionButton}>
                📧 Email Client
              </Link>
              <Link href={`tel:${phone}`} style={actionButton}>
                📞 Call Client
              </Link>
            </div>
          </Section>

          {/* Service Categories */}
          <Section style={categorySection}>
            <Heading style={h2}>🎯 Service Category Analysis</Heading>
            <div style={categoryInfo}>
              <Text style={categoryText}>
                <strong>Category:</strong> {getServiceCategory(service)}
                <br />
                <strong>Typical Duration:</strong> {getServiceDuration(service)}
                <br />
                <strong>Equipment Needed:</strong> {getEquipmentNeeds(service)}
                <br />
                <strong>Team Size:</strong> {getTeamSize(service)}
              </Text>
            </div>
          </Section>



          {/* Footer */}
          <Section style={footer}>
            <Text style={footerText}>
              This service request was automatically generated from the Rave Plug services form.
              <br />
              <strong>Service Level Agreement:</strong> {getResponseTime(service)} initial response time.
            </Text>
            <Text style={copyright}>© 2025 Rave Plug Services Team</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

// Helper functions for service analysis
function getServicePriority(service: string): string {
  const highPriority = ["emergency", "urgent", "same day", "tonight", "live event"]
  const mediumPriority = ["sound system", "lighting", "dj equipment", "stage setup"]

  const serviceLower = service.toLowerCase()

  if (highPriority.some((keyword) => serviceLower.includes(keyword))) {
    return "🔴 HIGH"
  } else if (mediumPriority.some((keyword) => serviceLower.includes(keyword))) {
    return "🟡 MEDIUM"
  }
  return "🟢 STANDARD"
}

function getResponseTime(service: string): string {
  const serviceLower = service.toLowerCase()

  if (serviceLower.includes("emergency") || serviceLower.includes("urgent")) {
    return "1 hour"
  } else if (serviceLower.includes("sound") || serviceLower.includes("lighting")) {
    return "4 hours"
  }
  return "24 hours"
}

function getServiceCategory(service: string): string {
  const serviceLower = service.toLowerCase()

  if (serviceLower.includes("sound") || serviceLower.includes("audio")) return "Audio Engineering"
  if (serviceLower.includes("light") || serviceLower.includes("visual")) return "Lighting & Visuals"
  if (serviceLower.includes("dj") || serviceLower.includes("equipment")) return "DJ Equipment"
  if (serviceLower.includes("stage") || serviceLower.includes("setup")) return "Stage & Setup"
  if (serviceLower.includes("security") || serviceLower.includes("crowd")) return "Event Security"
  if (serviceLower.includes("photo") || serviceLower.includes("video")) return "Media Production"

  return "General Services"
}

function getServiceDuration(service: string): string {
  const serviceLower = service.toLowerCase()

  if (serviceLower.includes("full event") || serviceLower.includes("festival")) return "8-12 hours"
  if (serviceLower.includes("setup") || serviceLower.includes("installation")) return "4-6 hours"
  if (serviceLower.includes("consultation") || serviceLower.includes("planning")) return "1-2 hours"

  return "4-8 hours"
}

function getEquipmentNeeds(service: string): string {
  const serviceLower = service.toLowerCase()

  if (serviceLower.includes("sound")) return "Speakers, Mixers, Microphones, Cables"
  if (serviceLower.includes("light")) return "LED Panels, Lasers, Fog Machines, Controllers"
  if (serviceLower.includes("dj")) return "Turntables, CDJs, Mixer, Headphones"
  if (serviceLower.includes("stage")) return "Platforms, Barriers, Trusses, Rigging"

  return "Standard event equipment package"
}

function getTeamSize(service: string): string {
  const serviceLower = service.toLowerCase()

  if (serviceLower.includes("festival") || serviceLower.includes("large")) return "6-10 technicians"
  if (serviceLower.includes("sound") || serviceLower.includes("lighting")) return "3-5 technicians"
  if (serviceLower.includes("consultation") || serviceLower.includes("planning")) return "1-2 specialists"

  return "2-4 technicians"
}

export default ServiceRequestEmail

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

const overviewSection = {
  margin: "20px 0",
}

const serviceHighlight = {
  backgroundColor: "#1f2937",
  padding: "20px",
  borderRadius: "12px",
  border: "2px solid #dc2626",
  textAlign: "center" as const,
}

const serviceTitle = {
  color: "#ffffff",
  fontSize: "20px",
  fontWeight: "700",
  margin: "0 0 8px",
}

const eventTitle = {
  color: "#c4b5fd",
  fontSize: "16px",
  fontWeight: "500",
  margin: "0",
}

const clientSection = {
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
  minWidth: "100px",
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

const phoneLink = {
  color: "#dc2626",
  textDecoration: "none",
  fontWeight: "600",
}

const serviceSection = {
  backgroundColor: "#0f0f0f",
  padding: "20px",
  borderRadius: "8px",
  border: "1px solid #dc2626",
  margin: "20px 0",
}

const serviceCard = {
  margin: "0",
}

const serviceRow = {
  display: "flex",
  marginBottom: "12px",
  alignItems: "center",
}

const serviceLabel = {
  color: "#fecaca",
  fontSize: "14px",
  fontWeight: "600",
  margin: "0",
  minWidth: "140px",
}

const serviceValue = {
  color: "#ffffff",
  fontSize: "14px",
  fontWeight: "600",
  margin: "0",
}

const priorityBadge = {
  fontSize: "12px",
  fontWeight: "700",
  padding: "4px 8px",
  borderRadius: "4px",
  backgroundColor: "#dc2626",
  color: "#ffffff",
}

const responseTime = {
  color: "#10b981",
  fontSize: "14px",
  fontWeight: "600",
  margin: "0",
}

const actionsSection = {
  backgroundColor: "#0f0f0f",
  padding: "20px",
  borderRadius: "8px",
  border: "1px solid #dc2626",
  margin: "20px 0",
}

const actionGrid = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "12px",
}

const actionButton = {
  backgroundColor: "#dc2626",
  color: "#ffffff",
  fontSize: "14px",
  fontWeight: "600",
  textDecoration: "none",
  padding: "12px 16px",
  borderRadius: "6px",
  display: "block",
  textAlign: "center" as const,
}

const categorySection = {
  backgroundColor: "#111111",
  padding: "20px",
  borderRadius: "8px",
  border: "1px solid #333333",
  margin: "20px 0",
}

const categoryInfo = {
  backgroundColor: "#000000",
  padding: "16px",
  borderRadius: "6px",
  border: "1px solid #444444",
}

const categoryText = {
  color: "#e5e5e5",
  fontSize: "14px",
  lineHeight: "22px",
  margin: "0",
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
