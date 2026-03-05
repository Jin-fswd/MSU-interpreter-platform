import nodemailer from "nodemailer";

export async function POST(req: Request) {
  const { formData } = await req.json();
  const smtpHost = process.env.SMTP_HOST || "smtp.gmail.com";
  const smtpPort = Number(process.env.SMTP_PORT || 587);
  const smtpSecure = process.env.SMTP_SECURE === "true" || smtpPort === 465;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const smtpReceiver = process.env.SMTP_RECEIVER || process.env.RECEIVER;

  if (!smtpUser || !smtpPass || !smtpReceiver) {
    console.error("SMTP config missing required env vars.");
    return Response.json("Mail server is not configured.", { status: 500 });
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure,
    requireTLS: !smtpSecure,
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  const mailOptions = {
    from: smtpUser,
    replyTo: formData.email,
    // Backward compatibility: allow both SMTP_RECEIVER and RECEIVER.
    to: smtpReceiver,
    subject: `${formData.subject} - ${formData.name}`,
    text: formData.message,
  };

  try {
    await transporter.sendMail(mailOptions);
    return Response.json("Email sent successfully.", { status: 200 });
  } catch (err: unknown) {
    const error = err as { code?: string; command?: string; message?: string };
    console.error("SMTP send failed", {
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      code: error?.code,
      command: error?.command,
      message: error?.message,
    });
    return Response.json("Failed to send email. Please try again later.", {
      status: 500,
    });
  }
}
