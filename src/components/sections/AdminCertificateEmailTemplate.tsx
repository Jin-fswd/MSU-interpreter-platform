"use client";

import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import StarterKit from "@tiptap/starter-kit";
import {
  Color,
  FontFamily,
  FontSize,
  TextStyle,
} from "@tiptap/extension-text-style";

const StyledLink = Link.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      style: {
        default: null,
        parseHTML: (element) => element.getAttribute("style"),
        renderHTML: (attributes) => {
          const style = (attributes as { style?: string | null }).style;
          if (!style) return {};
          return { style };
        },
      },
    };
  },
});
import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import {
  Bold,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Palette,
  Quote,
  Redo2,
  Type,
  Undo2,
  Underline as UnderlineIcon,
} from "lucide-react";

const FONT_SIZE_OPTIONS = [
  { label: "12", value: "12px" },
  { label: "14", value: "14px" },
  { label: "16", value: "16px" },
  { label: "18", value: "18px" },
  { label: "20", value: "20px" },
  { label: "24", value: "24px" },
  { label: "28", value: "28px" },
  { label: "32", value: "32px" },
] as const;

const FONT_FAMILY_OPTIONS = [
  { label: "Default", value: "" },
  { label: "Sans Serif", value: "Inter, Arial, sans-serif" },
  { label: "Serif", value: "Georgia, 'Times New Roman', serif" },
  { label: "Monospace", value: "'Courier New', monospace" },
  { label: "Noto Sans KR", value: "'Noto Sans KR', sans-serif" },
] as const;

import { Button } from "@/components/ui/button";
import Spinner from "@/components/ui/Spinner";

type CourseListItem = {
  courseId: number;
  title: string;
  imageUrl: string | null;
  hasTemplate: boolean;
  isActive: boolean;
  updatedAt: string | null;
};

type CourseListResponse = {
  courses: CourseListItem[];
  variables: string[];
  sampleData: Record<string, string>;
  defaultTemplate: { subject: string; htmlBody: string };
};

type TemplateResponse = {
  courseId: number;
  subject: string;
  htmlBody: string;
  isActive: number;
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

function statusMeta(item: CourseListItem) {
  if (!item.hasTemplate) {
    return {
      dot: "bg-gray-400",
      label: "Off",
      labelClass: "text-gray-500",
      title: "No template — will not send",
    } as const;
  }
  if (!item.isActive) {
    return {
      dot: "bg-amber-500",
      label: "Inactive",
      labelClass: "text-amber-700",
      title: "Template saved but inactive",
    } as const;
  }
  return {
    dot: "bg-emerald-500",
    label: "Active",
    labelClass: "text-emerald-700",
    title: "Template active — emails will be sent",
  } as const;
}

function CourseThumbnail({
  imageUrl,
  title,
}: {
  imageUrl: string | null;
  title: string;
}) {
  const initial = (title.trim()[0] ?? "?").toUpperCase();
  if (!imageUrl) {
    return (
      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-md bg-[#eef1ea] text-sm font-semibold text-[#4f5a46]">
        {initial}
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imageUrl}
      alt=""
      className="h-12 w-12 flex-shrink-0 rounded-md border border-gray-200 object-cover"
    />
  );
}

export default function AdminCertificateEmailTemplate() {
  const { user } = useKindeBrowserClient();
  const [courses, setCourses] = useState<CourseListItem[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [subject, setSubject] = useState("");
  const [htmlBody, setHtmlBody] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [testEmail, setTestEmail] = useState("");
  const [variables, setVariables] = useState<string[]>([]);
  const [sampleData, setSampleData] = useState<Record<string, string>>({});
  const [defaultTemplate, setDefaultTemplate] = useState<{
    subject: string;
    htmlBody: string;
  } | null>(null);
  const [previewSubject, setPreviewSubject] = useState("");
  const [previewHtml, setPreviewHtml] = useState("");
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [usingDefault, setUsingDefault] = useState(false);
  const [listLoading, setListLoading] = useState(true);
  const [templateLoading, setTemplateLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [testSending, setTestSending] = useState(false);
  const [message, setMessage] = useState("");

  const colorInputRef = useRef<HTMLInputElement | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      TextStyle,
      FontSize,
      FontFamily,
      Color,
      Placeholder.configure({
        placeholder:
          "Write the certificate email body here. Use merge fields for names, dates, and links.",
      }),
      StyledLink.configure({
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
        setListLoading(true);
        const response = await fetch(
          "/api/admin/email-templates/certificate?list=1"
        );
        const data = (await response.json()) as
          | CourseListResponse
          | { error: string };

        if (!response.ok || "error" in data) {
          throw new Error(
            "error" in data ? data.error : "Failed to load course list."
          );
        }

        setCourses(data.courses);
        setVariables(data.variables);
        setSampleData(data.sampleData);
        setDefaultTemplate(data.defaultTemplate);
      } catch (error) {
        console.error("Failed to load course list:", error);
        setMessage(
          error instanceof Error
            ? error.message
            : "Failed to load course list."
        );
      } finally {
        setListLoading(false);
      }
    })();
  }, []);

  const requestPreview = useCallback(
    async (
      nextSubject: string,
      nextHtmlBody: string,
      showSuccessMessage = false
    ) => {
      if (!nextSubject.trim() || !nextHtmlBody.trim()) {
        setPreviewSubject(nextSubject);
        setPreviewHtml("");
        return;
      }
      try {
        setPreviewLoading(true);
        const response = await fetch(
          "/api/admin/email-templates/certificate",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "preview",
              subject: nextSubject,
              htmlBody: nextHtmlBody,
            }),
          }
        );
        const data = (await response.json()) as
          | PreviewResponse
          | { error: string };

        if (!response.ok || "error" in data) {
          throw new Error(
            "error" in data ? data.error : "Failed to render preview."
          );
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
    },
    []
  );

  const loadCourseTemplate = useCallback(
    async (courseId: number) => {
      try {
        setTemplateLoading(true);
        setMessage("");
        const response = await fetch(
          `/api/admin/email-templates/certificate?courseId=${courseId}`
        );
        const data = (await response.json()) as
          | TemplateResponse
          | { error: string };

        if (!response.ok || "error" in data) {
          throw new Error(
            "error" in data
              ? data.error
              : "Failed to load course email template."
          );
        }

        setSubject(data.subject);
        setHtmlBody(data.htmlBody);
        setIsActive(data.isActive === 1 || data.usingDefault);
        setUpdatedAt(data.updatedAt);
        setUsingDefault(data.usingDefault);
        setVariables(data.variables);
        setSampleData(data.sampleData);
        await requestPreview(data.subject, data.htmlBody, false);
      } catch (error) {
        console.error("Failed to load course email template:", error);
        setMessage(
          error instanceof Error
            ? error.message
            : "Failed to load course email template."
        );
      } finally {
        setTemplateLoading(false);
      }
    },
    [requestPreview]
  );

  function handleSelectCourse(courseId: number) {
    if (selectedCourseId === courseId) return;
    setSelectedCourseId(courseId);
    void loadCourseTemplate(courseId);
  }

  async function handleSave() {
    if (!selectedCourseId) return;
    try {
      setSaving(true);
      setMessage("");
      const response = await fetch("/api/admin/email-templates/certificate", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: selectedCourseId,
          subject,
          htmlBody,
          isActive,
          updatedByEmail: user?.email ?? null,
        }),
      });
      const data = (await response.json()) as
        | {
            updatedAt: string;
            subject: string;
            htmlBody: string;
            isActive: number;
          }
        | { error: string };

      if (!response.ok || "error" in data) {
        throw new Error(
          "error" in data ? data.error : "Failed to save template."
        );
      }

      setUpdatedAt(data.updatedAt);
      setUsingDefault(false);
      setIsActive(data.isActive === 1);
      setCourses((prev) =>
        prev.map((course) =>
          course.courseId === selectedCourseId
            ? {
                ...course,
                hasTemplate: true,
                isActive: data.isActive === 1,
                updatedAt: data.updatedAt,
              }
            : course
        )
      );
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

  function handleFontSizeChange(value: string) {
    if (!editor) return;
    if (!value) {
      editor.chain().focus().unsetFontSize().run();
      return;
    }
    editor.chain().focus().setFontSize(value).run();
  }

  function handleFontFamilyChange(value: string) {
    if (!editor) return;
    if (!value) {
      editor.chain().focus().unsetFontFamily().run();
      return;
    }
    editor.chain().focus().setFontFamily(value).run();
  }

  function handleColorChange(value: string) {
    if (!editor) return;
    editor.chain().focus().setColor(value).run();
  }

  const currentFontSize =
    (editor?.getAttributes("textStyle").fontSize as string | undefined) ?? "";
  const currentFontFamily =
    (editor?.getAttributes("textStyle").fontFamily as string | undefined) ?? "";
  const currentColor =
    (editor?.getAttributes("textStyle").color as string | undefined) ??
    "#111827";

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

  function loadDefaultIntoEditor() {
    if (!defaultTemplate) return;
    setSubject(defaultTemplate.subject);
    setHtmlBody(defaultTemplate.htmlBody);
    setMessage(
      "Default template loaded into the editor. Save to apply it to this course."
    );
    void requestPreview(
      defaultTemplate.subject,
      defaultTemplate.htmlBody,
      false
    );
  }

  const sampleEntries = useMemo(() => Object.entries(sampleData), [sampleData]);
  const selectedCourse = useMemo(
    () => courses.find((course) => course.courseId === selectedCourseId) ?? null,
    [courses, selectedCourseId]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Certificate Email Template</h1>
        <p className="mt-1 text-sm text-gray-600">
          Emails are only sent for courses with a saved and active template.
          Select a course to edit its certificate email.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
        <aside className="rounded-lg border border-gray-200 bg-white">
          <div className="border-b px-4 py-3">
            <h2 className="text-sm font-semibold text-gray-700">
              Certificate-enabled courses
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              {listLoading
                ? "Loading courses..."
                : `${courses.length} course${courses.length === 1 ? "" : "s"}`}
            </p>
          </div>
          <ul className="max-h-[520px] overflow-y-auto divide-y">
            {listLoading && (
              <li className="flex items-center justify-center py-8">
                <Spinner />
              </li>
            )}
            {!listLoading && courses.length === 0 && (
              <li className="px-4 py-6 text-sm text-gray-500">
                No certificate-enabled courses found.
              </li>
            )}
            {!listLoading &&
              courses.map((course) => {
                const isSelected = course.courseId === selectedCourseId;
                const status = statusMeta(course);
                return (
                  <li key={course.courseId}>
                    <button
                      type="button"
                      onClick={() => handleSelectCourse(course.courseId)}
                      title={status.title}
                      className={`flex h-20 w-full items-center gap-3 px-3 text-left text-sm transition ${
                        isSelected
                          ? "bg-[#f0f3ec] border-l-4 border-[#717f64]"
                          : "hover:bg-gray-50 border-l-4 border-transparent"
                      }`}
                    >
                      <CourseThumbnail
                        imageUrl={course.imageUrl}
                        title={course.title}
                      />
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="line-clamp-2 font-medium text-gray-900">
                          {course.title}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1.5 text-[11px]">
                          <span
                            className={`inline-block h-2 w-2 rounded-full ${status.dot}`}
                          />
                          <span className={`font-medium ${status.labelClass}`}>
                            {status.label}
                          </span>
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
          </ul>
        </aside>

        <section className="min-w-0">
          {!selectedCourseId ? (
            <div className="flex min-h-[360px] items-center justify-center rounded-lg border border-dashed border-gray-300 bg-white p-8 text-sm text-gray-500">
              Select a course on the left to edit its certificate email template.
            </div>
          ) : templateLoading ? (
            <div className="flex min-h-[360px] items-center justify-center rounded-lg border border-gray-200 bg-white">
              <Spinner />
            </div>
          ) : (
            <div className="space-y-6">
              <div className="rounded-lg border border-gray-200 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wide text-gray-500">
                      Editing course
                    </div>
                    <h2 className="mt-1 text-lg font-semibold text-gray-900">
                      {selectedCourse?.title}
                    </h2>
                    {usingDefault ? (
                      <p className="mt-2 text-xs text-amber-700">
                        No template saved yet. Emails will not be sent until you
                        save an active template for this course.
                      </p>
                    ) : updatedAt ? (
                      <p className="mt-2 text-xs text-gray-500">
                        Last updated: {new Date(updatedAt).toLocaleString()}
                      </p>
                    ) : null}
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(event) => setIsActive(event.target.checked)}
                      className="h-4 w-4 accent-[#717f64]"
                    />
                    <span className="font-medium text-gray-700">
                      Active (send on issue)
                    </span>
                  </label>
                </div>
                {usingDefault && defaultTemplate && (
                  <div className="mt-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={loadDefaultIntoEditor}
                    >
                      Load default template
                    </Button>
                  </div>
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
                        onClick={() =>
                          editor?.chain().focus().toggleHeading({ level: 1 }).run()
                        }
                        isActive={editor?.isActive("heading", { level: 1 })}
                        disabled={!editor}
                      />
                      <ToolbarButton
                        icon={<Heading2 className="h-4 w-4" />}
                        label="Heading 2"
                        onClick={() =>
                          editor?.chain().focus().toggleHeading({ level: 2 }).run()
                        }
                        isActive={editor?.isActive("heading", { level: 2 })}
                        disabled={!editor}
                      />
                      <ToolbarButton
                        icon={<Heading3 className="h-4 w-4" />}
                        label="Heading 3"
                        onClick={() =>
                          editor?.chain().focus().toggleHeading({ level: 3 }).run()
                        }
                        isActive={editor?.isActive("heading", { level: 3 })}
                        disabled={!editor}
                      />
                      <div className="mx-1 h-7 w-px bg-gray-300" />
                      <select
                        value={currentFontFamily}
                        onChange={(event) =>
                          handleFontFamilyChange(event.target.value)
                        }
                        disabled={!editor}
                        title="Font family"
                        aria-label="Font family"
                        className="h-9 rounded-md border border-gray-300 bg-white px-2 text-xs text-gray-700 outline-none transition hover:bg-gray-50 focus:ring-2 focus:ring-[#717f64]/20 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {FONT_FAMILY_OPTIONS.map((option) => (
                          <option key={option.label} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <select
                        value={currentFontSize}
                        onChange={(event) =>
                          handleFontSizeChange(event.target.value)
                        }
                        disabled={!editor}
                        title="Font size"
                        aria-label="Font size"
                        className="h-9 rounded-md border border-gray-300 bg-white px-2 text-xs text-gray-700 outline-none transition hover:bg-gray-50 focus:ring-2 focus:ring-[#717f64]/20 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <option value="">Size</option>
                        {FONT_SIZE_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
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
                        onClick={() =>
                          editor?.chain().focus().toggleUnderline().run()
                        }
                        isActive={editor?.isActive("underline")}
                        disabled={!editor}
                      />
                      <div className="relative inline-flex">
                        <ToolbarButton
                          icon={
                            <span className="flex flex-col items-center">
                              <Palette className="h-3.5 w-3.5" />
                              <span
                                className="mt-0.5 h-1 w-4 rounded-sm"
                                style={{ backgroundColor: currentColor }}
                              />
                            </span>
                          }
                          label="Text color"
                          onClick={() => colorInputRef.current?.click()}
                          isActive={editor?.isActive("textStyle", {
                            color: currentColor,
                          })}
                          disabled={!editor}
                        />
                        <input
                          ref={colorInputRef}
                          type="color"
                          value={currentColor}
                          onChange={(event) =>
                            handleColorChange(event.target.value)
                          }
                          className="absolute inset-0 h-0 w-0 opacity-0"
                          tabIndex={-1}
                          aria-hidden="true"
                        />
                      </div>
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
                        onClick={() =>
                          editor?.chain().focus().toggleBulletList().run()
                        }
                        isActive={editor?.isActive("bulletList")}
                        disabled={!editor}
                      />
                      <ToolbarButton
                        icon={<ListOrdered className="h-4 w-4" />}
                        label="Numbered list"
                        onClick={() =>
                          editor?.chain().focus().toggleOrderedList().run()
                        }
                        isActive={editor?.isActive("orderedList")}
                        disabled={!editor}
                      />
                      <ToolbarButton
                        icon={<Quote className="h-4 w-4" />}
                        label="Quote"
                        onClick={() =>
                          editor?.chain().focus().toggleBlockquote().run()
                        }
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
                        Merge fields stay visible in the editor and are replaced
                        with real values when the email is sent.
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
                      This editor saves formatted HTML per course. Final email
                      styling is shown in the preview on the right.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      type="button"
                      onClick={() => requestPreview(subject, htmlBody, true)}
                      disabled={previewLoading}
                    >
                      {previewLoading ? "Updating Preview..." : "Refresh Preview"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleSave}
                      disabled={saving}
                    >
                      {saving ? "Saving..." : "Save Template"}
                    </Button>
                  </div>

                  {message && (
                    <p className="text-sm text-gray-600">{message}</p>
                  )}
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
                    <div className="text-sm font-medium text-gray-700">
                      Sample variables
                    </div>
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
            </div>
          )}
        </section>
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

        .certificate-email-editor .tiptap h3 {
          font-size: 1.1rem;
          font-weight: 600;
          line-height: 1.4;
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
