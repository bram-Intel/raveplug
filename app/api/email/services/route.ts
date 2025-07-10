import { Resend } from "resend";
import ServiceRequestEmail from "../_components/services-email";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const { name, phone, email, service, event } = await req.json();

    const { data, error } = await resend.emails.send({
      from: "services@raveplugng.com",
      to: "elameendaiyabu@gmail.com",
      subject: "Service Support - Rave Plug",
      react: ServiceRequestEmail({ name, phone, email, service, event }),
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
