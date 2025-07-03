import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const { name, phone, email, service, event } = await req.json();

    const { data, error } = await resend.emails.send({
      from: "services@raveplugng.com",
      to: "raveplugng@gmail.com",
      subject: "Service Support - Rave Plug",
      html: `<p>Service support form</p>
<p>Name: ${name}</p>
<p>Email: ${email}</p>
<p>Phone: ${phone}</p>
<p>Service Needed: ${service}</p>
<p>For Event: ${event}</p>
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
