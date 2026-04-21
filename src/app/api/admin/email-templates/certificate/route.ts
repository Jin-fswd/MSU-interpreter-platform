import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

import { usersTable } from "@/db/schema";
import { db } from "@/lib/db";
import {
  CERTIFICATE_EMAIL_VARIABLE_LABELS,
  DEFAULT_CERTIFICATE_EMAIL_TEMPLATE,
  SAMPLE_CERTIFICATE_EMAIL_VARIABLES,
  getCourseCertificateEmailTemplate,
  listCourseEmailTemplates,
  previewCertificateEmailTemplate,
  sendTestCertificateEmail,
  upsertCourseCertificateEmailTemplate,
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

function parseCourseId(raw: string | null) {
  if (!raw) return null;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
}

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const listParam = url.searchParams.get("list");
    const courseIdParam = url.searchParams.get("courseId");

    if (listParam === "1") {
      const courses = await listCourseEmailTemplates();
      return NextResponse.json({
        courses,
        variables: [...CERTIFICATE_EMAIL_VARIABLE_LABELS],
        sampleData: SAMPLE_CERTIFICATE_EMAIL_VARIABLES,
        defaultTemplate: DEFAULT_CERTIFICATE_EMAIL_TEMPLATE,
      });
    }

    const courseId = parseCourseId(courseIdParam);
    if (!courseId) {
      return NextResponse.json(
        { error: "A valid courseId query parameter is required." },
        { status: 400 }
      );
    }

    const template = await getCourseCertificateEmailTemplate(courseId);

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
    const courseId = parseCourseId(
      typeof body?.courseId === "number"
        ? String(body.courseId)
        : typeof body?.courseId === "string"
          ? body.courseId
          : null
    );
    const subject = String(body?.subject ?? "");
    const htmlBody = String(body?.htmlBody ?? "");
    const isActive =
      typeof body?.isActive === "boolean" ? body.isActive : true;
    const updatedByEmail =
      typeof body?.updatedByEmail === "string" ? body.updatedByEmail : undefined;

    if (!courseId) {
      return NextResponse.json(
        { error: "A valid courseId is required." },
        { status: 400 }
      );
    }

    if (!subject.trim() || !htmlBody.trim()) {
      return NextResponse.json(
        { error: "Subject and email body are required." },
        { status: 400 }
      );
    }

    const updatedByUserId = await findUpdatedByUserId(updatedByEmail);
    const saved = await upsertCourseCertificateEmailTemplate({
      courseId,
      subject,
      htmlBody,
      isActive,
      updatedByUserId,
    });

    return NextResponse.json({
      id: saved.id,
      courseId: saved.course_id,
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
