import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const { email, fullName, subject, message } = await req.json();

    const { data, error } = await resend.emails.send({
      from: "support@raveplugng.com",
      to: "raveplugng@gmail.com",
      subject: "Customer Support- Rave Plug",
      html: `<p>Customer support form</p>
<p>Name: ${fullName}</p>
<p>Email: ${email}</p>
<p>Subject: ${subject}</p>
<p>Message: ${message}</p>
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
