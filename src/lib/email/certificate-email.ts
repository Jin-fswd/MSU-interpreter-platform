import { eq } from "drizzle-orm";
import { Resend } from "resend";

import { emailTemplatesTable } from "@/db/schema";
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

type StoredTemplate = {
  subject: string;
  html_body: string;
};

const DEFAULT_CERTIFICATE_EMAIL_TEMPLATE: CertificateEmailTemplateValues = {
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

function normalizeTemplateValues(template?: Partial<StoredTemplate> | null) {
  return {
    subject: template?.subject?.trim() || DEFAULT_CERTIFICATE_EMAIL_TEMPLATE.subject,
    htmlBody:
      template?.html_body?.trim() || DEFAULT_CERTIFICATE_EMAIL_TEMPLATE.htmlBody,
  };
}

export async function getCertificateEmailTemplate() {
  const rows = await db
    .select({
      subject: emailTemplatesTable.subject,
      html_body: emailTemplatesTable.html_body,
      is_active: emailTemplatesTable.is_active,
      updated_at: emailTemplatesTable.updated_at,
    })
    .from(emailTemplatesTable)
    .where(eq(emailTemplatesTable.template_key, CERTIFICATE_EMAIL_TEMPLATE_KEY))
    .limit(1);

  const current = rows[0];

  return {
    ...normalizeTemplateValues(current),
    isActive: current?.is_active ?? 1,
    updatedAt: current?.updated_at ?? null,
    usingDefault: !current,
  };
}

export async function upsertCertificateEmailTemplate(input: {
  subject: string;
  htmlBody: string;
  updatedByUserId?: number | null;
}) {
  const normalizedSubject = input.subject.trim();
  const normalizedHtmlBody = input.htmlBody.trim();

  if (!normalizedSubject || !normalizedHtmlBody) {
    throw new Error("Subject and email body are required.");
  }

  const updatedAt = new Date().toISOString();

  const result = await db
    .insert(emailTemplatesTable)
    .values({
      template_key: CERTIFICATE_EMAIL_TEMPLATE_KEY,
      subject: normalizedSubject,
      html_body: normalizedHtmlBody,
      updated_by: input.updatedByUserId ?? null,
      updated_at: updatedAt,
      is_active: 1,
    })
    .onConflictDoUpdate({
      target: emailTemplatesTable.template_key,
      set: {
        subject: normalizedSubject,
        html_body: normalizedHtmlBody,
        updated_by: input.updatedByUserId ?? null,
        updated_at: updatedAt,
        is_active: 1,
      },
    })
    .returning({
      id: emailTemplatesTable.id,
      subject: emailTemplatesTable.subject,
      html_body: emailTemplatesTable.html_body,
      updated_at: emailTemplatesTable.updated_at,
      is_active: emailTemplatesTable.is_active,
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

export async function sendCertificateIssuedEmail(input: {
  to: string;
  variables: CertificateEmailVariables;
}) {
  try {
    const template = await getCertificateEmailTemplate();

    if (template.isActive !== 1) {
      return { sent: false, reason: "template_inactive" as const };
    }

    return await sendRenderedCertificateEmail({
      to: input.to,
      template,
      variables: input.variables,
    });
  } catch (error) {
    console.error("Failed to send certificate notification email:", error);
    return { sent: false, reason: "send_failed" as const };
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
