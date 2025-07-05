import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    const { error: contactError } = await resend.contacts.create({
      email: email,
      unsubscribed: false,
      audienceId: "948be996-2d09-4d22-8792-ba12ee435dd1",
    });
    if (contactError) {
      console.log(contactError);
      return Response.json(
        { contactError, message: "failed" },
        { status: 500 },
      );
    }

    const { data, error } = await resend.emails.send({
      from: "newsletter@raveplugng.com",
      to: email,
      subject: "Newsletter - Rave Plug",
      html: `<p>Thank you for joining the rave plug email list</p>
`,
    });

    if (error) {
      console.log(error);
      return Response.json({ error, message: "failed" }, { status: 500 });
    }

    return Response.json(data);
  } catch (error) {
    return Response.json({ error }, { status: 500 });
  }
}
