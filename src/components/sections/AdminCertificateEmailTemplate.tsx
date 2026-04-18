"use client";

import { type ReactNode, useEffect, useMemo, useState } from "react";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import StarterKit from "@tiptap/starter-kit";
import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import {
  Bold,
  Heading1,
  Heading2,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Type,
  Undo2,
  Underline as UnderlineIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import Spinner from "@/components/ui/Spinner";

type TemplateResponse = {
  subject: string;
  htmlBody: string;
  updatedAt: string | null;
  usingDefault: boolean;
  variables: string[];
  sampleData: Record<string, string>;
};

type PreviewResponse = {
  subject: string;
  html: string;
  sampleData: Record<string, string>;
};

const BUTTON_SNIPPETS = [
  {
    label: "Paragraph",
    value: "<p>Your certificate for <strong>{{courseTitle}}</strong> is ready.</p>",
  },
  {
    label: "Button Link",
    value:
      '<p><a href="{{certificateUrl}}" style="display:inline-block;padding:10px 16px;background-color:#717f64;color:#ffffff;text-decoration:none;border-radius:6px;">View certificate</a></p>',
  },
] as const;

type ToolbarButtonProps = {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  isActive?: boolean;
  disabled?: boolean;
};

function ToolbarButton({
  icon,
  label,
  onClick,
  isActive = false,
  disabled = false,
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-md border text-sm transition ${
        isActive
          ? "border-[#717f64] bg-[#717f64] text-white shadow-sm"
          : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
      } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
    >
      {icon}
    </button>
  );
}

export default function AdminCertificateEmailTemplate() {
  const { user } = useKindeBrowserClient();
  const [subject, setSubject] = useState("");
  const [htmlBody, setHtmlBody] = useState("");
  const [testEmail, setTestEmail] = useState("");
  const [variables, setVariables] = useState<string[]>([]);
  const [sampleData, setSampleData] = useState<Record<string, string>>({});
  const [previewSubject, setPreviewSubject] = useState("");
  const [previewHtml, setPreviewHtml] = useState("");
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [usingDefault, setUsingDefault] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [testSending, setTestSending] = useState(false);
  const [message, setMessage] = useState("");

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Underline,
      Placeholder.configure({
        placeholder:
          "Write the certificate email body here. Use merge fields for names, dates, and links.",
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        protocols: ["http", "https", "mailto"],
      }),
    ],
    content: "",
    editorProps: {
      attributes: {
        class:
          "tiptap min-h-[360px] px-4 py-4 text-sm leading-6 text-gray-900 outline-none",
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      const nextHtml = currentEditor.getHTML();
      setHtmlBody(nextHtml === "<p></p>" ? "" : nextHtml);
    },
  });

  useEffect(() => {
    if (user?.email && !testEmail) {
      setTestEmail(user.email);
    }
  }, [user?.email, testEmail]);

  useEffect(() => {
    if (!editor) return;

    const currentHtml = editor.getHTML();
    const normalizedHtml = htmlBody || "<p></p>";
    if (currentHtml !== normalizedHtml) {
      editor.commands.setContent(normalizedHtml, { emitUpdate: false });
    }
  }, [editor, htmlBody]);

  useEffect(() => {
    void (async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/admin/email-templates/certificate");
        const data = (await response.json()) as
          | TemplateResponse
          | { error: string };

        if (!response.ok || "error" in data) {
          throw new Error(
            "error" in data
              ? data.error
              : "Failed to load certificate email template."
          );
        }

        setSubject(data.subject);
        setHtmlBody(data.htmlBody);
        setVariables(data.variables);
        setSampleData(data.sampleData);
        setUpdatedAt(data.updatedAt);
        setUsingDefault(data.usingDefault);
        setPreviewLoading(true);
        const previewResponse = await fetch("/api/admin/email-templates/certificate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "preview",
            subject: data.subject,
            htmlBody: data.htmlBody,
          }),
        });
        const previewData = (await previewResponse.json()) as
          | PreviewResponse
          | { error: string };

        if (!previewResponse.ok || "error" in previewData) {
          throw new Error(
            "error" in previewData ? previewData.error : "Failed to render preview."
          );
        }

        setPreviewSubject(previewData.subject);
        setPreviewHtml(previewData.html);
      } catch (error) {
        console.error("Failed to load certificate email template:", error);
        setMessage(
          error instanceof Error
            ? error.message
            : "Failed to load certificate email template."
        );
      } finally {
        setPreviewLoading(false);
        setLoading(false);
      }
    })();
  }, []);

  async function requestPreview(
    nextSubject = subject,
    nextHtmlBody = htmlBody,
    showSuccessMessage = true
  ) {
    try {
      setPreviewLoading(true);
      const response = await fetch("/api/admin/email-templates/certificate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "preview",
          subject: nextSubject,
          htmlBody: nextHtmlBody,
        }),
      });
      const data = (await response.json()) as PreviewResponse | { error: string };

      if (!response.ok || "error" in data) {
        throw new Error("error" in data ? data.error : "Failed to render preview.");
      }

      setPreviewSubject(data.subject);
      setPreviewHtml(data.html);
      setSampleData(data.sampleData);
      if (showSuccessMessage) {
        setMessage("Preview updated.");
      }
    } catch (error) {
      console.error("Failed to render certificate email preview:", error);
      setMessage(
        error instanceof Error ? error.message : "Failed to render preview."
      );
    } finally {
      setPreviewLoading(false);
    }
  }

  async function handleSave() {
    try {
      setSaving(true);
      setMessage("");
      const response = await fetch("/api/admin/email-templates/certificate", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          htmlBody,
          updatedByEmail: user?.email ?? null,
        }),
      });
      const data = (await response.json()) as
        | { updatedAt: string; subject: string; htmlBody: string }
        | { error: string };

      if (!response.ok || "error" in data) {
        throw new Error("error" in data ? data.error : "Failed to save template.");
      }

      setUpdatedAt(data.updatedAt);
      setUsingDefault(false);
      await requestPreview(subject, htmlBody, false);
      setMessage("Template saved.");
    } catch (error) {
      console.error("Failed to save certificate email template:", error);
      setMessage(
        error instanceof Error ? error.message : "Failed to save template."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleSendTest() {
    try {
      setTestSending(true);
      setMessage("");
      const response = await fetch("/api/admin/email-templates/certificate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send-test",
          subject,
          htmlBody,
          testEmail,
        }),
      });
      const data = (await response.json()) as
        | { message: string }
        | { error: string };

      if (!response.ok || "error" in data) {
        throw new Error(
          "error" in data ? data.error : "Failed to send test email."
        );
      }

      setMessage(data.message);
    } catch (error) {
      console.error("Failed to send test certificate email:", error);
      setMessage(
        error instanceof Error ? error.message : "Failed to send test email."
      );
    } finally {
      setTestSending(false);
    }
  }

  function insertIntoEditor(snippet: string) {
    if (!editor) return;
    editor.chain().focus().insertContent(snippet).run();
  }

  function setLink() {
    if (!editor) return;

    const previousUrl = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Enter link URL", previousUrl || "https://");

    if (url === null) {
      return;
    }

    if (!url.trim()) {
      editor.chain().focus().unsetLink().run();
      return;
    }

    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }

  const sampleEntries = useMemo(() => Object.entries(sampleData), [sampleData]);

  if (loading) {
    return (
      <div className="flex min-h-[240px] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Certificate Email Template</h1>
        <p className="mt-1 text-sm text-gray-600">
          Edit the email sent after certificate issue and admin reissue.
        </p>
        {usingDefault && (
          <p className="mt-2 text-sm text-amber-700">
            Default template is currently being used until you save changes.
          </p>
        )}
        {updatedAt && (
          <p className="mt-1 text-xs text-gray-500">
            Last updated: {new Date(updatedAt).toLocaleString()}
          </p>
        )}
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Email subject
        </label>
        <input
          type="text"
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          placeholder="Your certificate is ready for {{courseTitle}}"
          className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#717f64]"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4 rounded-lg border border-gray-200 bg-white p-4">
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <ToolbarButton
                icon={<Type className="h-4 w-4" />}
                label="Paragraph"
                onClick={() => editor?.chain().focus().setParagraph().run()}
                isActive={editor?.isActive("paragraph")}
                disabled={!editor}
              />
              <ToolbarButton
                icon={<Heading1 className="h-4 w-4" />}
                label="Heading 1"
                onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
                isActive={editor?.isActive("heading", { level: 1 })}
                disabled={!editor}
              />
              <ToolbarButton
                icon={<Heading2 className="h-4 w-4" />}
                label="Heading 2"
                onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
                isActive={editor?.isActive("heading", { level: 2 })}
                disabled={!editor}
              />
              <div className="mx-1 h-7 w-px bg-gray-300" />
              <ToolbarButton
                icon={<Bold className="h-4 w-4" />}
                label="Bold"
                onClick={() => editor?.chain().focus().toggleBold().run()}
                isActive={editor?.isActive("bold")}
                disabled={!editor}
              />
              <ToolbarButton
                icon={<Italic className="h-4 w-4" />}
                label="Italic"
                onClick={() => editor?.chain().focus().toggleItalic().run()}
                isActive={editor?.isActive("italic")}
                disabled={!editor}
              />
              <ToolbarButton
                icon={<UnderlineIcon className="h-4 w-4" />}
                label="Underline"
                onClick={() => editor?.chain().focus().toggleUnderline().run()}
                isActive={editor?.isActive("underline")}
                disabled={!editor}
              />
              <ToolbarButton
                icon={<Link2 className="h-4 w-4" />}
                label="Link"
                onClick={setLink}
                isActive={editor?.isActive("link")}
                disabled={!editor}
              />
              <div className="mx-1 h-7 w-px bg-gray-300" />
              <ToolbarButton
                icon={<List className="h-4 w-4" />}
                label="Bullet list"
                onClick={() => editor?.chain().focus().toggleBulletList().run()}
                isActive={editor?.isActive("bulletList")}
                disabled={!editor}
              />
              <ToolbarButton
                icon={<ListOrdered className="h-4 w-4" />}
                label="Numbered list"
                onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                isActive={editor?.isActive("orderedList")}
                disabled={!editor}
              />
              <ToolbarButton
                icon={<Quote className="h-4 w-4" />}
                label="Quote"
                onClick={() => editor?.chain().focus().toggleBlockquote().run()}
                isActive={editor?.isActive("blockquote")}
                disabled={!editor}
              />
              <div className="mx-1 h-7 w-px bg-gray-300" />
              <ToolbarButton
                icon={<Undo2 className="h-4 w-4" />}
                label="Undo"
                onClick={() => editor?.chain().focus().undo().run()}
                disabled={!editor?.can().chain().focus().undo().run()}
              />
              <ToolbarButton
                icon={<Redo2 className="h-4 w-4" />}
                label="Redo"
                onClick={() => editor?.chain().focus().redo().run()}
                disabled={!editor?.can().chain().focus().redo().run()}
              />
            </div>

            <div className="mb-3 rounded-md border border-dashed border-gray-300 bg-white p-3">
              <div className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
                Merge fields
              </div>
              <div className="flex flex-wrap gap-2">
                {variables.map((variable) => (
                  <button
                    key={variable}
                    type="button"
                    onClick={() => insertIntoEditor(variable)}
                    className="rounded-full border border-[#cfd6c8] bg-[#f5f7f2] px-3 py-1 text-xs font-medium text-[#4f5a46] transition hover:bg-[#e9efe2]"
                  >
                    {variable}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-gray-500">
                Merge fields stay visible in the editor and are replaced with real values when the email is sent.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {BUTTON_SNIPPETS.map((snippet) => (
                <button
                  key={snippet.label}
                  type="button"
                  onClick={() => insertIntoEditor(snippet.value)}
                  className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50"
                >
                  Insert {snippet.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Email body
            </label>
            <div className="certificate-email-editor rounded-xl border border-gray-200 bg-white shadow-sm transition focus-within:border-[#717f64] focus-within:ring-4 focus-within:ring-[#717f64]/10">
              <EditorContent editor={editor} />
            </div>
            <p className="mt-2 text-xs text-gray-500">
              This editor saves formatted HTML to the template table. Final email styling is shown in the preview on the right.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              onClick={() => requestPreview()}
              disabled={previewLoading}
            >
              {previewLoading ? "Updating Preview..." : "Refresh Preview"}
            </Button>
            <Button type="button" variant="outline" onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : "Save Template"}
            </Button>
          </div>

          {message && <p className="text-sm text-gray-600">{message}</p>}
        </div>

        <div className="space-y-4 rounded-lg border border-gray-200 bg-white p-4">
          <div>
            <h2 className="text-lg font-semibold">Preview</h2>
            <p className="mt-1 text-xs text-gray-500">
              Preview uses sample certificate data.
            </p>
          </div>

          <div className="rounded border border-gray-200 bg-gray-50 p-3">
            <div className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Subject
            </div>
            <div className="mt-1 text-sm font-medium text-gray-900">
              {previewSubject || "(No subject)"}
            </div>
          </div>

          <iframe
            title="Certificate email preview"
            sandbox=""
            srcDoc={previewHtml}
            className="h-[320px] w-full rounded border border-gray-200 bg-white"
          />

          <div className="space-y-2 rounded border border-gray-200 bg-gray-50 p-3">
            <label className="block text-sm font-medium text-gray-700">
              Send test email
            </label>
            <input
              type="email"
              value={testEmail}
              onChange={(event) => setTestEmail(event.target.value)}
              placeholder="admin@example.com"
              className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#717f64]"
            />
            <Button
              type="button"
              variant="outline"
              onClick={handleSendTest}
              disabled={testSending}
            >
              {testSending ? "Sending..." : "Send Test Email"}
            </Button>
          </div>

          <div className="rounded border border-dashed border-gray-300 p-3">
            <div className="text-sm font-medium text-gray-700">Sample variables</div>
            <div className="mt-2 space-y-2 text-xs text-gray-600">
              {sampleEntries.map(([key, value]) => (
                <div key={key}>
                  <span className="font-mono">{`{{${key}}}`}</span>: {value}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <style jsx global>{`
        .certificate-email-editor .tiptap:focus {
          outline: none;
        }

        .certificate-email-editor .tiptap p.is-editor-empty:first-child::before {
          color: #9ca3af;
          content: attr(data-placeholder);
          float: left;
          height: 0;
          pointer-events: none;
        }

        .certificate-email-editor .tiptap h1 {
          font-size: 1.5rem;
          font-weight: 700;
          line-height: 1.25;
          margin: 0 0 0.75rem;
        }

        .certificate-email-editor .tiptap h2 {
          font-size: 1.25rem;
          font-weight: 700;
          line-height: 1.35;
          margin: 0 0 0.75rem;
        }

        .certificate-email-editor .tiptap p {
          margin: 0 0 0.85rem;
        }

        .certificate-email-editor .tiptap ul,
        .certificate-email-editor .tiptap ol {
          margin: 0 0 0.85rem;
          padding-left: 1.5rem;
        }

        .certificate-email-editor .tiptap blockquote {
          border-left: 3px solid #d1d5db;
          color: #4b5563;
          margin: 0 0 0.85rem;
          padding-left: 1rem;
        }

        .certificate-email-editor .tiptap a {
          color: #2563eb;
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
}
