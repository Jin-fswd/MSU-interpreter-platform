import { Resend } from "resend";

export async function POST(req: Request) {
  const { formData } = await req.json();
  const resendApiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM || "onboarding@resend.dev";
  const toEmail =
    process.env.RESEND_TO || process.env.SMTP_RECEIVER || process.env.RECEIVER;

  if (!resendApiKey || !toEmail) {
    console.error("Resend config missing required env vars.");
    return Response.json("Mail server is not configured.", { status: 500 });
  }

  const resend = new Resend(resendApiKey);

  try {
    const { error } = await resend.emails.send({
      from: fromEmail,
      to: toEmail,
      replyTo: formData.email,
      subject: `${formData.subject} - ${formData.name}`,
      text: formData.message,
    });

    if (error) {
      console.error("Resend send failed", {
        name: error.name,
        message: error.message,
      });
      return Response.json("Failed to send email. Please try again later.", {
        status: 500,
      });
    }

    return Response.json("Email sent successfully.", { status: 200 });
  } catch (err: unknown) {
    const error = err as { name?: string; message?: string };
    console.error("Resend request failed", {
      name: error?.name,
      message: error?.message,
    });
    return Response.json("Failed to send email. Please try again later.", {
      status: 500,
    });
  }
}
