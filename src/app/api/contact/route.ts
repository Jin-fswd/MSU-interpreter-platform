import nodemailer from "nodemailer";

export async function POST(req: Request) {
  const { formData } = await req.json();

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const mailOptions = {
    from: formData.email,
    // Backward compatibility: allow both SMTP_RECEIVER and RECEIVER.
    to: process.env.SMTP_RECEIVER || process.env.RECEIVER,
    subject: `${formData.subject} - ${formData.name}`,
    text: formData.message,
  };

  try {
    await transporter.sendMail(mailOptions);
    return Response.json("Email sent successfully.", { status: 200 });
  } catch (err) {
    console.error(err);
    return Response.json("Failed to send email. Please try again later.", {
      status: 500,
    });
  }
}
