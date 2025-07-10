import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
  Button,
  Section,
  Hr,
  Link,
} from "@react-email/components";

export const NewsletterSignupEmail = () => (
  <Html>
    <Head />
    <Preview>
      🔥 Welcome to the underground! You&apos;re now plugged into the hottest
      rave scene
    </Preview>
    <Body style={main}>
      <Container style={container}>
        {/* Header with Logo */}
        <Section style={header}>
          <Text style={logo}>⚡ RAVE PLUG</Text>
          <Text style={tagline}>Your Gateway to events like never before</Text>
        </Section>

        {/* Main Content */}
        <Heading style={h1}>Welcome to the Movement! 🎵</Heading>

        <Text style={text}>
          <strong>You&apos;re officially plugged in!</strong> 🔌
        </Text>

        <Text style={text}>
          Thank you for joining our exclusive email list. You&apos;re now part
          of an underground community of <strong>500+ ravers</strong> who never
          miss a beat.
        </Text>

        {/* What to Expect Section */}
        <Section style={benefitsSection}>
          <Heading style={h2}>What&apos;s Coming Your Way:</Heading>
          <Text style={benefitItem}>
            🎫 <strong>Exclusive Presale Access</strong> - Get tickets before
            anyone else
          </Text>
          <Text style={benefitItem}>
            🎧 <strong>Artist Spotlights</strong> - Discover the next big names
            in the industry
          </Text>
          <Text style={benefitItem}>
            💎 <strong>VIP Experiences</strong> - Backstage access and meet &
            greets
          </Text>
          <Text style={benefitItem}>
            🌍 <strong>Nationwide Event Updates</strong> - From Abuja to Lagos
          </Text>
        </Section>

        {/* CTA Button */}
        <Section style={buttonSection}>
          <Button style={button} href="https://raveplugng.com/events">
            Explore Events Now
          </Button>
        </Section>

        <Hr style={hr} />

        {/* Community Stats */}
        <Section style={statsSection}>
          <Text style={statsTitle}>Buy tickets now:</Text>
          <Text style={statsText}>
            🔴 <strong>5+</strong> events happening right now
            <br />
            🎵 <strong>20+</strong> events this month
            <br />
            🌆 <strong>All</strong> cities nationwide
            <br />⚡ <strong>24/7</strong> non-stop events
          </Text>
        </Section>

        <Hr style={hr} />

        {/* Footer */}
        <Section style={footer}>
          <Text style={footerText}>
            Keep the energy alive! Follow us for daily updates:
          </Text>
          <Text style={socialLinks}>
            <Link
              href="https://snapchat.com/add/theraveplugng"
              style={socialLink}
            >
              Snapchat
            </Link>
            •
            <Link href="https://wa.me/2347054879560" style={socialLink}>
              Whatsapp
            </Link>
            •
            <Link href="tel:07041720078" style={socialLink}>
              Phone
            </Link>
            •
            <Link
              href="https://www.tiktok.com/@theraveplugng"
              style={socialLink}
            >
              Tiktok
            </Link>
          </Text>

          <Text style={copyright}>
            © 2025 Rave Plug. All rights reserved.
            <br />
            Connecting you to events nationwide
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
);

export default NewsletterSignupEmail;

// Styles
const main = {
  backgroundColor: "#000000",
  margin: "0 auto",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
};

const container = {
  margin: "auto",
  padding: "20px",
  maxWidth: "600px",
};

const header = {
  textAlign: "center" as const,
  marginBottom: "40px",
  padding: "20px",
  background: "linear-gradient(135deg, #dc2626 0%, #991b1b 100%)",
  borderRadius: "12px",
};

const logo = {
  color: "#ffffff",
  fontSize: "32px",
  fontWeight: "900",
  margin: "0",
  letterSpacing: "2px",
};

const tagline = {
  color: "#fecaca",
  fontSize: "14px",
  margin: "8px 0 0 0",
  fontWeight: "500",
};

const h1 = {
  color: "#ffffff",
  fontSize: "28px",
  fontWeight: "700",
  lineHeight: "36px",
  margin: "0 0 24px",
  textAlign: "center" as const,
};

const h2 = {
  color: "#dc2626",
  fontSize: "20px",
  fontWeight: "600",
  lineHeight: "28px",
  margin: "0 0 16px",
};

const text = {
  color: "#e5e5e5",
  fontSize: "16px",
  lineHeight: "26px",
  margin: "0 0 20px",
};

const benefitsSection = {
  backgroundColor: "#111111",
  padding: "24px",
  borderRadius: "8px",
  border: "1px solid #333333",
  margin: "32px 0",
};

const benefitItem = {
  color: "#e5e5e5",
  fontSize: "15px",
  lineHeight: "24px",
  margin: "0 0 12px",
};

const buttonSection = {
  textAlign: "center" as const,
  margin: "32px 0",
};

const button = {
  backgroundColor: "#dc2626",
  borderRadius: "8px",
  color: "#ffffff",
  fontSize: "16px",
  fontWeight: "600",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "inline-block",
  padding: "16px 32px",
  border: "none",
  cursor: "pointer",
};

const hr = {
  borderColor: "#333333",
  margin: "32px 0",
};

const statsSection = {
  backgroundColor: "#0f0f0f",
  padding: "20px",
  borderRadius: "8px",
  textAlign: "center" as const,
  border: "1px solid #dc2626",
};

const statsTitle = {
  color: "#dc2626",
  fontSize: "18px",
  fontWeight: "600",
  margin: "0 0 12px",
};

const statsText = {
  color: "#e5e5e5",
  fontSize: "14px",
  lineHeight: "22px",
  margin: "0",
};

const footer = {
  textAlign: "center" as const,
  marginTop: "40px",
};

const footerText = {
  color: "#888888",
  fontSize: "14px",
  margin: "0 0 12px",
};

const socialLinks = {
  color: "#888888",
  fontSize: "14px",
  margin: "0 0 24px",
};

const socialLink = {
  color: "#dc2626",
  textDecoration: "none",
  margin: "0 4px",
};

const copyright = {
  color: "#444444",
  fontSize: "11px",
  lineHeight: "16px",
  margin: "0",
};
