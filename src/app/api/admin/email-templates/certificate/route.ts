import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

import { usersTable } from "@/db/schema";
import { db } from "@/lib/db";
import {
  CERTIFICATE_EMAIL_VARIABLE_LABELS,
  SAMPLE_CERTIFICATE_EMAIL_VARIABLES,
  getCertificateEmailTemplate,
  previewCertificateEmailTemplate,
  sendTestCertificateEmail,
  upsertCertificateEmailTemplate,
} from "@/lib/email/certificate-email";

async function findUpdatedByUserId(email?: string) {
  if (!email?.trim()) {
    return null;
  }

  const users = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.email, email.trim()))
    .limit(1);

  return users[0]?.id ?? null;
}

export async function GET() {
  try {
    const template = await getCertificateEmailTemplate();

    return NextResponse.json({
      ...template,
      variables: [...CERTIFICATE_EMAIL_VARIABLE_LABELS],
      sampleData: SAMPLE_CERTIFICATE_EMAIL_VARIABLES,
    });
  } catch (error) {
    console.error("Failed to load certificate email template:", error);
    return NextResponse.json(
      { error: "Failed to load certificate email template." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const subject = String(body?.subject ?? "");
    const htmlBody = String(body?.htmlBody ?? "");
    const updatedByEmail =
      typeof body?.updatedByEmail === "string" ? body.updatedByEmail : undefined;

    if (!subject.trim() || !htmlBody.trim()) {
      return NextResponse.json(
        { error: "Subject and email body are required." },
        { status: 400 }
      );
    }

    const updatedByUserId = await findUpdatedByUserId(updatedByEmail);
    const saved = await upsertCertificateEmailTemplate({
      subject,
      htmlBody,
      updatedByUserId,
    });

    return NextResponse.json({
      id: saved.id,
      subject: saved.subject,
      htmlBody: saved.html_body,
      updatedAt: saved.updated_at,
      isActive: saved.is_active,
    });
  } catch (error) {
    console.error("Failed to save certificate email template:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to save certificate email template.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const action = body?.action;
    const subject = String(body?.subject ?? "");
    const htmlBody = String(body?.htmlBody ?? "");

    if (!subject.trim() || !htmlBody.trim()) {
      return NextResponse.json(
        { error: "Subject and email body are required." },
        { status: 400 }
      );
    }

    if (action === "preview") {
      const preview = previewCertificateEmailTemplate({
        subject,
        htmlBody,
      });

      return NextResponse.json({
        ...preview,
        sampleData: SAMPLE_CERTIFICATE_EMAIL_VARIABLES,
      });
    }

    if (action === "send-test") {
      const testEmail = String(body?.testEmail ?? "").trim();

      if (!testEmail) {
        return NextResponse.json(
          { error: "A test email recipient is required." },
          { status: 400 }
        );
      }

      await sendTestCertificateEmail({
        to: testEmail,
        subject,
        htmlBody,
      });

      return NextResponse.json({
        success: true,
        message: `Test email sent to ${testEmail}.`,
      });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (error) {
    console.error("Failed to process certificate email template action:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to process certificate email template action.",
      },
      { status: 500 }
    );
  }
}
