import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
    try {
        const { qrCodeImage, email } = await req.json();

        if (!qrCodeImage) {
            return Response.json(
                {
                    error: "Missing Email or Image in request body.",
                },
                { status: 400 },
            );
        }
        const base64Data = qrCodeImage.replace(
            /^data:image\/(png|jpeg);base64,/,
            "",
        );

        const { data, error } = await resend.emails.send({
            from: "onboarding@resend.dev",
            to: email,
            subject: "Ticket Purchase - Rave Plug",
            html: "<p>Congrats on your ticket purchase</p>",
            attachments: [
                {
                    filename: "qrcode.png",
                    content: base64Data,
                    contentType: "png",
                },
            ],
        });

        if (error) {
            return Response.json({ error }, { status: 500 });
        }

        return Response.json(data);
    } catch (error) {
        return Response.json({ error }, { status: 500 });
    }
}
