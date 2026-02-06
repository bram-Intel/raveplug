import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy - Rave Plug",
  description:
    "Learn how Rave Plug collects, uses, and protects your personal information. Read our comprehensive privacy policy for event ticketing services.",
  openGraph: {
    title: "Privacy Policy - Rave Plug",
    description:
      "Learn how we collect, use, and protect your personal information on our event ticketing platform.",
    url: "/privacy",
  },
  twitter: {
    card: "summary",
    title: "Privacy Policy - Rave Plug",
    description:
      "Learn how Rave Plug protects your personal information and privacy.",
  },
  alternates: {
    canonical: "/privacy",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function Page() {
  return (
    <div className=" bg-black text-white">
      <div className="sm:px-20 px-5 py-5 border-t grid gap-2">
        <h1 className="text-xl font-bold">PRIVACY POLICY</h1>

        <p className="text-wrap leading-10">
          Protecting your private information is our priority. This Statement of
          Privacy applies to Rave Plug Nigeria and governs data collection and
          usage. For the purposes of this Privacy Policy, unless otherwise
          noted, all references to Rave Plug Tickets include raveplugng.com .
          The Rave Plug Ticket website is an e-commerce site. By using the Rave
          Plug Ticket website, you consent to the data practices described in
          this statement.
        </p>

        <h2 className="text-xl font-bold">
          COLLECTION OF PERSONAL INFORMATION
        </h2>

        <p className="text-wrap leading-10">
          Rave Plug may collect personally identifiable information, such as
          your name and email address. We may gather additional personal or non
          personal information in the future. Information about your device
          hardware and software may be automatically collected by Rave Plug.
          This information can include: your IP address, browser type, domain
          names, access times and referring website addresses. This information
          is used for the operation of the service, to maintain quality of the
          service, and to provide general statistics regarding use of the Rave
          Plug website. In cases of on-site payment, Rave Plug and the payment
          platform used does not save your Bank details and any other
          information provided by you at the stage. Rave Plug encourages you to
          review the privacy statements of websites you choose to link to from
          Rave Plug so that you can understand how those websites collect, use
          and share your information. Rave Plug is not responsible for the
          privacy statements or other content on websites outside of the Rave
          Plug website.
        </p>

        <h2 className="text-xl font-bold">USE OF YOUR PERSONAL INFORMATION</h2>

        <p className="text-wrap leading-10">
          On Ticket Purchase, the email address provided by you(User) can and
          may be accessible to the Event host associated with the purchased
          tickets, the Email address can and may be accessible to Rave Plug for
          sending promotional contents and periodic emails. Rave Plug collects
          and uses your personal information to operate its website(s) and
          deliver the services you have requested.
        </p>
      </div>
    </div>
  );
}
