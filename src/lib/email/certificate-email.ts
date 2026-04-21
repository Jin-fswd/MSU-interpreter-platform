import { and, asc, eq } from "drizzle-orm";
import { Resend } from "resend";

import { courseEmailTemplatesTable, coursesTable } from "@/db/schema";
import { db } from "@/lib/db";

export const CERTIFICATE_EMAIL_TEMPLATE_KEY = "certificate_issued";

export const CERTIFICATE_EMAIL_VARIABLE_LABELS = [
  "{{userName}}",
  "{{courseTitle}}",
  "{{certificateUrl}}",
  "{{issuedDate}}",
  "{{certificateName}}",
  "{{cin}}",
] as const;

export type CertificateEmailVariables = {
  userName: string;
  courseTitle: string;
  certificateUrl: string;
  issuedDate: string;
  certificateName: string;
  cin: string;
};

export type CertificateEmailTemplateValues = {
  subject: string;
  htmlBody: string;
};

export const DEFAULT_CERTIFICATE_EMAIL_TEMPLATE: CertificateEmailTemplateValues = {
  subject: "Your certificate is ready for {{courseTitle}}",
  htmlBody:
    '<div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827;"><p>Hello {{userName}},</p><p>Your certificate for <strong>{{courseTitle}}</strong> has been issued.</p><p>Certificate name: <strong>{{certificateName}}</strong><br />Issue date: <strong>{{issuedDate}}</strong><br />Certificate ID: <strong>{{cin}}</strong></p><p><a href="{{certificateUrl}}" style="display: inline-block; padding: 10px 16px; background-color: #717f64; color: #ffffff; text-decoration: none; border-radius: 6px;">View certificate</a></p><p>Thank you.</p></div>',
};

export const SAMPLE_CERTIFICATE_EMAIL_VARIABLES: CertificateEmailVariables = {
  userName: "Alex Johnson",
  courseTitle: "Business English Masterclass",
  certificateUrl: "https://example.com/certificates/sample-certificate.pdf",
  issuedDate: "April 17, 2026",
  certificateName: "Alex Johnson",
  cin: "MSU-001-002-SAMPLE",
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function sanitizeTemplateHtml(html: string) {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .replace(/\sjavascript:/gi, " ");
}

function replaceVariable(
  template: string,
  key: keyof CertificateEmailVariables,
  value: string,
  escape = false
) {
  const safeValue = escape ? escapeHtml(value) : value;
  return template.replaceAll(`{{${key}}}`, safeValue);
}

function applyTemplateVariables(
  template: CertificateEmailTemplateValues,
  variables: CertificateEmailVariables
) {
  let subject = template.subject;
  let html = sanitizeTemplateHtml(template.htmlBody);

  (Object.entries(variables) as [keyof CertificateEmailVariables, string][]).forEach(
    ([key, value]) => {
      subject = replaceVariable(subject, key, value, false);
      html = replaceVariable(html, key, value, true);
    }
  );

  return {
    subject,
    html,
    text: html
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n\n")
      .replace(/<[^>]+>/g, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim(),
  };
}

type CourseTemplateRow = {
  id: number;
  subject: string;
  html_body: string;
  is_active: number;
  updated_at: string;
};

export type CourseCertificateEmailTemplate = {
  courseId: number;
  subject: string;
  htmlBody: string;
  isActive: number;
  updatedAt: string | null;
  usingDefault: boolean;
};

async function fetchCourseTemplateRow(courseId: number) {
  const rows = await db
    .select({
      id: courseEmailTemplatesTable.id,
      subject: courseEmailTemplatesTable.subject,
      html_body: courseEmailTemplatesTable.html_body,
      is_active: courseEmailTemplatesTable.is_active,
      updated_at: courseEmailTemplatesTable.updated_at,
    })
    .from(courseEmailTemplatesTable)
    .where(
      and(
        eq(courseEmailTemplatesTable.course_id, courseId),
        eq(courseEmailTemplatesTable.template_key, CERTIFICATE_EMAIL_TEMPLATE_KEY)
      )
    )
    .limit(1);

  return (rows[0] ?? null) as CourseTemplateRow | null;
}

export async function getCourseCertificateEmailTemplate(
  courseId: number
): Promise<CourseCertificateEmailTemplate> {
  const row = await fetchCourseTemplateRow(courseId);

  if (!row) {
    return {
      courseId,
      subject: DEFAULT_CERTIFICATE_EMAIL_TEMPLATE.subject,
      htmlBody: DEFAULT_CERTIFICATE_EMAIL_TEMPLATE.htmlBody,
      isActive: 0,
      updatedAt: null,
      usingDefault: true,
    };
  }

  return {
    courseId,
    subject: row.subject,
    htmlBody: row.html_body,
    isActive: row.is_active,
    updatedAt: row.updated_at,
    usingDefault: false,
  };
}

export type CourseEmailTemplateListItem = {
  courseId: number;
  title: string;
  imageUrl: string | null;
  hasTemplate: boolean;
  isActive: boolean;
  updatedAt: string | null;
};

export async function listCourseEmailTemplates(): Promise<
  CourseEmailTemplateListItem[]
> {
  const rows = await db
    .select({
      id: coursesTable.id,
      title: coursesTable.title,
      imageUrl: coursesTable.imageUrl,
      is_active: coursesTable.is_active,
      certificate_enabled: coursesTable.certificate_enabled,
      templateIsActive: courseEmailTemplatesTable.is_active,
      templateUpdatedAt: courseEmailTemplatesTable.updated_at,
    })
    .from(coursesTable)
    .leftJoin(
      courseEmailTemplatesTable,
      and(
        eq(courseEmailTemplatesTable.course_id, coursesTable.id),
        eq(courseEmailTemplatesTable.template_key, CERTIFICATE_EMAIL_TEMPLATE_KEY)
      )
    )
    .where(
      and(
        eq(coursesTable.certificate_enabled, 1),
        eq(coursesTable.is_active, 1)
      )
    )
    .orderBy(asc(coursesTable.title));

  return rows.map((row) => ({
    courseId: row.id,
    title: row.title,
    imageUrl: row.imageUrl ?? null,
    hasTemplate: row.templateIsActive !== null,
    isActive: row.templateIsActive === 1,
    updatedAt: row.templateUpdatedAt ?? null,
  }));
}

export async function upsertCourseCertificateEmailTemplate(input: {
  courseId: number;
  subject: string;
  htmlBody: string;
  isActive?: boolean;
  updatedByUserId?: number | null;
}) {
  const normalizedSubject = input.subject.trim();
  const normalizedHtmlBody = input.htmlBody.trim();

  if (!normalizedSubject || !normalizedHtmlBody) {
    throw new Error("Subject and email body are required.");
  }

  const updatedAt = new Date().toISOString();
  const isActive = input.isActive === false ? 0 : 1;

  const result = await db
    .insert(courseEmailTemplatesTable)
    .values({
      course_id: input.courseId,
      template_key: CERTIFICATE_EMAIL_TEMPLATE_KEY,
      subject: normalizedSubject,
      html_body: normalizedHtmlBody,
      is_active: isActive,
      updated_by: input.updatedByUserId ?? null,
      updated_at: updatedAt,
    })
    .onConflictDoUpdate({
      target: [
        courseEmailTemplatesTable.course_id,
        courseEmailTemplatesTable.template_key,
      ],
      set: {
        subject: normalizedSubject,
        html_body: normalizedHtmlBody,
        is_active: isActive,
        updated_by: input.updatedByUserId ?? null,
        updated_at: updatedAt,
      },
    })
    .returning({
      id: courseEmailTemplatesTable.id,
      course_id: courseEmailTemplatesTable.course_id,
      subject: courseEmailTemplatesTable.subject,
      html_body: courseEmailTemplatesTable.html_body,
      is_active: courseEmailTemplatesTable.is_active,
      updated_at: courseEmailTemplatesTable.updated_at,
    });

  return result[0];
}

export function previewCertificateEmailTemplate(
  values: CertificateEmailTemplateValues,
  variables: CertificateEmailVariables = SAMPLE_CERTIFICATE_EMAIL_VARIABLES
) {
  return applyTemplateVariables(values, variables);
}

async function sendRenderedCertificateEmail(input: {
  to: string;
  template: CertificateEmailTemplateValues;
  variables: CertificateEmailVariables;
}) {
  const resendApiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM || "onboarding@resend.dev";

  if (!resendApiKey) {
    console.warn("Certificate email skipped: RESEND_API_KEY is missing.");
    return { sent: false, reason: "missing_api_key" as const };
  }

  const resend = new Resend(resendApiKey);
  const rendered = applyTemplateVariables(input.template, input.variables);
  const { error } = await resend.emails.send({
    from: fromEmail,
    to: input.to,
    subject: rendered.subject,
    html: rendered.html,
    text: rendered.text,
  });

  if (error) {
    throw new Error(error.message || "Failed to send certificate email.");
  }

  return { sent: true as const };
}

export type CertificateEmailSendResult =
  | { sent: true }
  | {
      sent: false;
      reason:
        | "missing_api_key"
        | "no_course_template"
        | "template_inactive"
        | "send_failed";
    };

export async function sendCertificateIssuedEmail(input: {
  courseId: number;
  to: string;
  variables: CertificateEmailVariables;
}): Promise<CertificateEmailSendResult> {
  try {
    const template = await fetchCourseTemplateRow(input.courseId);

    if (!template) {
      console.info(
        `Certificate email skipped for course ${input.courseId}: no per-course template configured.`
      );
      return { sent: false, reason: "no_course_template" };
    }

    if (template.is_active !== 1) {
      console.info(
        `Certificate email skipped for course ${input.courseId}: template is inactive.`
      );
      return { sent: false, reason: "template_inactive" };
    }

    return await sendRenderedCertificateEmail({
      to: input.to,
      template: {
        subject: template.subject,
        htmlBody: template.html_body,
      },
      variables: input.variables,
    });
  } catch (error) {
    console.error("Failed to send certificate notification email:", error);
    return { sent: false, reason: "send_failed" };
  }
}

export async function sendTestCertificateEmail(input: {
  to: string;
  subject: string;
  htmlBody: string;
}) {
  try {
    return await sendRenderedCertificateEmail({
      to: input.to,
      template: {
        subject: input.subject,
        htmlBody: input.htmlBody,
      },
      variables: SAMPLE_CERTIFICATE_EMAIL_VARIABLES,
    });
  } catch (error) {
    console.error("Failed to send test certificate email:", error);
    throw error;
  }
}
