"use client";

import { type ReactNode, useEffect, useRef } from "react";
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
import { normalizeRichTextValue } from "@/lib/rich-text";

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

type RichTextEditorProps = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  tokens?: string[];
  onTokenClick?: (token: string) => void;
  footer?: ReactNode;
  minHeightClassName?: string;
};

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

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Write here...",
  tokens = [],
  onTokenClick,
  footer,
  minHeightClassName = "min-h-[260px]",
}: RichTextEditorProps) {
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
        placeholder,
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
        class: `tiptap ${minHeightClassName} px-4 py-4 text-sm leading-6 text-gray-900 outline-none`,
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      const nextHtml = currentEditor.getHTML();
      onChange(nextHtml === "<p></p>" ? "" : nextHtml);
    },
  });

  useEffect(() => {
    if (!editor) return;

    const currentHtml = editor.getHTML();
    const normalizedHtml = normalizeRichTextValue(value);
    if (currentHtml !== normalizedHtml) {
      editor.commands.setContent(normalizedHtml, { emitUpdate: false });
    }
  }, [editor, value]);

  function setLink() {
    if (!editor) return;

    const previousUrl = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Enter link URL", previousUrl || "https://");

    if (url === null) return;

    if (!url.trim()) {
      editor.chain().focus().unsetLink().run();
      return;
    }

    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }

  function insertToken(token: string) {
    if (onTokenClick) {
      onTokenClick(token);
      return;
    }
    if (!editor) return;
    editor.chain().focus().insertContent(token).run();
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

  return (
    <div className="space-y-3">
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
          <ToolbarButton
            icon={<Heading3 className="h-4 w-4" />}
            label="Heading 3"
            onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
            isActive={editor?.isActive("heading", { level: 3 })}
            disabled={!editor}
          />
          <div className="mx-1 h-7 w-px bg-gray-300" />
          <select
            value={currentFontFamily}
            onChange={(event) => handleFontFamilyChange(event.target.value)}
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
            onChange={(event) => handleFontSizeChange(event.target.value)}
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
            onClick={() => editor?.chain().focus().toggleUnderline().run()}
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
              isActive={editor?.isActive("textStyle", { color: currentColor })}
              disabled={!editor}
            />
            <input
              ref={colorInputRef}
              type="color"
              value={currentColor}
              onChange={(event) => handleColorChange(event.target.value)}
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

        {tokens.length > 0 && (
          <div className="rounded-md border border-dashed border-gray-300 bg-white p-3">
            <div className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
              Merge fields
            </div>
            <div className="flex flex-wrap gap-2">
              {tokens.map((token) => (
                <button
                  key={token}
                  type="button"
                  onClick={() => insertToken(token)}
                  className="rounded-full border border-[#cfd6c8] bg-[#f5f7f2] px-3 py-1 text-xs font-medium text-[#4f5a46] transition hover:bg-[#e9efe2]"
                >
                  {token}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="rich-text-editor rounded-xl border border-gray-200 bg-white shadow-sm transition focus-within:border-[#717f64] focus-within:ring-4 focus-within:ring-[#717f64]/10">
        <EditorContent editor={editor} />
      </div>

      {footer}

      <style jsx global>{`
        .rich-text-editor .tiptap:focus {
          outline: none;
        }

        .rich-text-editor .tiptap p.is-editor-empty:first-child::before {
          color: #9ca3af;
          content: attr(data-placeholder);
          float: left;
          height: 0;
          pointer-events: none;
        }

        .rich-text-editor .tiptap h1 {
          font-size: 1.5rem;
          font-weight: 700;
          line-height: 1.25;
          margin: 0 0 0.75rem;
        }

        .rich-text-editor .tiptap h2 {
          font-size: 1.25rem;
          font-weight: 700;
          line-height: 1.35;
          margin: 0 0 0.75rem;
        }

        .rich-text-editor .tiptap h3 {
          font-size: 1.1rem;
          font-weight: 600;
          line-height: 1.4;
          margin: 0 0 0.75rem;
        }

        .rich-text-editor .tiptap p {
          margin: 0 0 0.85rem;
        }

        .rich-text-editor .tiptap ul,
        .rich-text-editor .tiptap ol {
          margin: 0 0 0.85rem;
          padding-left: 1.5rem;
        }

        .rich-text-editor .tiptap blockquote {
          border-left: 3px solid #d1d5db;
          color: #4b5563;
          margin: 0 0 0.85rem;
          padding-left: 1rem;
        }

        .rich-text-editor .tiptap a {
          color: #2563eb;
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
}

