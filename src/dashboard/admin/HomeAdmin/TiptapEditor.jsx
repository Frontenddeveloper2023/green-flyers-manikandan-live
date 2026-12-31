import React, { useEffect, useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import Youtube from "@tiptap/extension-youtube";
import {
  Table,
  TableRow,
  TableHeader,
  TableCell,
} from "@tiptap/extension-table";
import { showToast } from "../../../utils/toast";
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  Pilcrow,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  Unlink,
  Image as ImageIcon,
  Table as TableIcon,
  Plus,
  Trash2,
  Undo2,
  Redo2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Youtube as YoutubeIcon,
  X,
} from "lucide-react";

/**
 * Custom Image extension that preserves inline `style` (width, alignment, margin)
 * so resized images render identically in BlogDetail and Admin Preview.
 */
const StyledImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      style: {
        default: null,
        parseHTML: (element) => element.getAttribute("style"),
        renderHTML: (attributes) => {
          if (!attributes.style) return {};
          return { style: attributes.style };
        },
      },
    };
  },
});

const ToolbarButton = ({
  onClick,
  active = false,
  disabled = false,
  title,
  children,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={title}
    className={`!inline-flex !items-center !justify-center !p-1.5 !rounded-md !border !text-xs !transition-colors !cursor-pointer disabled:!opacity-40 disabled:!cursor-not-allowed ${
      active
        ? "!bg-[#2e7d32] !text-white !border-[#2e7d32]"
        : "!bg-white !text-gray-700 !border-transparent hover:!bg-emerald-50 hover:!text-[#2e7d32] hover:!border-emerald-200"
    }`}
  >
    {children}
  </button>
);

const Divider = () => (
  <span className="!w-px !h-5 !bg-gray-300 !mx-1 !shrink-0" aria-hidden="true" />
);

/**
 * Tiptap v3 Rich Text Editor drop-in replacement for CKEditorField.
 * Props: { value, onChange, placeholder }
 */
const TiptapEditor = ({
  value = "",
  onChange,
  placeholder = "Write your blog content here...",
}) => {
  const fileInputRef = useRef(null);
  const [selectedImage, setSelectedImage] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        link: false,
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),
      StyledImage.configure({
        inline: false,
        allowBase64: true,
      }),
      Placeholder.configure({
        placeholder,
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Youtube.configure({
        controls: true,
        nocookie: true,
        width: 640,
        height: 360,
      }),
      Table.configure({
        resizable: false,
      }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: value || "",
    onUpdate: ({ editor: instance }) => {
      if (onChange) {
        onChange(instance.getHTML());
      }
    },
    onSelectionUpdate: ({ editor: instance }) => {
      setSelectedImage(instance.isActive("image"));
    },
  });

  // Sync external value changes (e.g. switching between edit posts / reset form)
  useEffect(() => {
    if (!editor) return;
    const currentHtml = editor.getHTML();
    const nextHtml = value || "";
    if (nextHtml !== currentHtml) {
      editor.commands.setContent(nextHtml, { emitUpdate: false });
    }
  }, [value, editor]);

  if (!editor) return null;

  const handleSetLink = () => {
    const previousUrl = editor.getAttributes("link").href || "";
    const url = window.prompt("Enter URL (https://...)", previousUrl);
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim() })
      .run();
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast.warning("Please upload a valid image file");
      e.target.value = "";
      return;
    }
    const MAX_IMAGE_SIZE = 500 * 1024; // 500KB
    if (file.size > MAX_IMAGE_SIZE) {
      showToast.warning("Image size must be 500KB or less.");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        editor
          .chain()
          .focus()
          .setImage({
            src: reader.result,
            alt: file.name || "Blog image",
            style: "width: 100%; height: auto; display: block; margin: 1rem auto;",
          })
          .run();
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleApplyImageStyle = (width, align = "center") => {
    let margin = "1rem auto";
    if (align === "left") margin = "1rem auto 1rem 0";
    if (align === "right") margin = "1rem 0 1rem auto";
    const style =
      width === "100%"
        ? `width: 100%; height: auto; display: block; margin: ${margin};`
        : `width: ${width}; height: auto; display: block; margin: ${margin};`;

    editor.chain().focus().updateAttributes("image", { style }).run();
  };

  const getCurrentImageWidth = () => {
    const style = editor.getAttributes("image").style || "";
    const match = style.match(/width:\s*(\d+%)/);
    return match ? match[1] : "100%";
  };

  const handleAddYoutube = () => {
    const url = window.prompt("Enter YouTube Video URL");
    if (!url || !url.trim()) return;
    editor.commands.setYoutubeVideo({
      src: url.trim(),
      width: 640,
      height: 360,
    });
  };

  const isInTable = editor.isActive("table");

  return (
    <div className="tiptap-editor-wrapper !border !border-gray-300 !rounded-lg !bg-white !overflow-hidden focus-within:!border-[#2e7d32] focus-within:!ring-2 focus-within:!ring-[#2e7d32]/20 !transition-all">
      {/* Main Toolbar */}
      <div className="!flex !flex-wrap !items-center !gap-1 !p-2 !bg-[#f8fafc] !border-b !border-[#e2e8f0]">
        {/* Undo / Redo */}
        <ToolbarButton
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          title="Undo"
        >
          <Undo2 size={15} />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          title="Redo"
        >
          <Redo2 size={15} />
        </ToolbarButton>

        <Divider />

        {/* Headings & Paragraph */}
        <ToolbarButton
          onClick={() => editor.chain().focus().setParagraph().run()}
          active={editor.isActive("paragraph")}
          title="Paragraph"
        >
          <Pilcrow size={15} />
        </ToolbarButton>
        <ToolbarButton
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          active={editor.isActive("heading", { level: 2 })}
          title="Heading 2"
        >
          <Heading2 size={15} />
        </ToolbarButton>
        <ToolbarButton
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
          active={editor.isActive("heading", { level: 3 })}
          title="Heading 3"
        >
          <Heading3 size={15} />
        </ToolbarButton>

        <Divider />

        {/* Bold / Italic */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          active={editor.isActive("bold")}
          title="Bold"
        >
          <Bold size={15} />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          active={editor.isActive("italic")}
          title="Italic"
        >
          <Italic size={15} />
        </ToolbarButton>

        <Divider />

        {/* Alignment */}
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
          active={editor.isActive({ textAlign: "left" })}
          title="Align Left"
        >
          <AlignLeft size={15} />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
          active={editor.isActive({ textAlign: "center" })}
          title="Align Center"
        >
          <AlignCenter size={15} />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
          active={editor.isActive({ textAlign: "right" })}
          title="Align Right"
        >
          <AlignRight size={15} />
        </ToolbarButton>

        <Divider />

        {/* Lists & Quote */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          active={editor.isActive("bulletList")}
          title="Bullet List"
        >
          <List size={15} />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          active={editor.isActive("orderedList")}
          title="Numbered List"
        >
          <ListOrdered size={15} />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          active={editor.isActive("blockquote")}
          title="Block Quote"
        >
          <Quote size={15} />
        </ToolbarButton>

        <Divider />

        {/* Link */}
        <ToolbarButton
          onClick={handleSetLink}
          active={editor.isActive("link")}
          title="Add / Edit Link"
        >
          <LinkIcon size={15} />
        </ToolbarButton>
        {editor.isActive("link") && (
          <ToolbarButton
            onClick={() => editor.chain().focus().unsetLink().run()}
            title="Remove Link"
          >
            <Unlink size={15} />
          </ToolbarButton>
        )}

        <Divider />

        {/* Image Upload (Base64) */}
        <ToolbarButton
          onClick={() => fileInputRef.current?.click()}
          title="Upload Image"
        >
          <ImageIcon size={15} />
        </ToolbarButton>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageFileChange}
        />

        {/* Table Insert */}
        <ToolbarButton
          onClick={() =>
            editor
              .chain()
              .focus()
              .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
              .run()
          }
          title="Insert Table (3×3)"
        >
          <TableIcon size={15} />
        </ToolbarButton>

        {/* YouTube Embed */}
        <ToolbarButton onClick={handleAddYoutube} title="Embed YouTube Video">
          <YoutubeIcon size={15} />
        </ToolbarButton>
      </div>

      {/* Contextual Table Controls */}
      {isInTable && (
        <div className="!flex !flex-wrap !items-center !gap-1.5 !px-2.5 !py-1.5 !bg-slate-50 !border-b !border-slate-200 !text-[11px] !font-medium !text-slate-700">
          <span className="!font-bold !text-[#2e7d32] !mr-1">Table:</span>
          <button
            type="button"
            onClick={() => editor.chain().focus().addRowAfter().run()}
            className="!inline-flex !items-center !gap-1 !px-2 !py-0.5 !bg-white !border !border-slate-300 !rounded hover:!bg-emerald-50 !cursor-pointer"
          >
            <Plus size={12} /> Row
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().deleteRow().run()}
            className="!inline-flex !items-center !gap-1 !px-2 !py-0.5 !bg-white !border !border-slate-300 !rounded hover:!bg-red-50 hover:!text-red-600 !cursor-pointer"
          >
            Delete Row
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().addColumnAfter().run()}
            className="!inline-flex !items-center !gap-1 !px-2 !py-0.5 !bg-white !border !border-slate-300 !rounded hover:!bg-emerald-50 !cursor-pointer"
          >
            <Plus size={12} /> Col
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().deleteColumn().run()}
            className="!inline-flex !items-center !gap-1 !px-2 !py-0.5 !bg-white !border !border-slate-300 !rounded hover:!bg-red-50 hover:!text-red-600 !cursor-pointer"
          >
            Delete Col
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().deleteTable().run()}
            className="!inline-flex !items-center !gap-1 !px-2 !py-0.5 !bg-red-50 !text-red-700 !border !border-red-200 !rounded hover:!bg-red-100 !cursor-pointer !ml-auto"
          >
            <Trash2 size={12} /> Delete Table
          </button>
        </div>
      )}

      {/* Contextual Image Resize & Alignment Toolbar */}
      {selectedImage && (
        <div className="!flex !flex-wrap !items-center !gap-2 !px-2.5 !py-1.5 !bg-emerald-50 !border-b !border-emerald-200 !text-xs !font-semibold !text-emerald-900">
          <span>Image Size:</span>
          {["25%", "50%", "75%", "100%"].map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => handleApplyImageStyle(size, "center")}
              className="!px-2 !py-0.5 !bg-white hover:!bg-[#2e7d32] hover:!text-white !border !border-emerald-300 !rounded !transition-colors !cursor-pointer"
            >
              {size}
            </button>
          ))}
          <Divider />
          <span>Align:</span>
          {["left", "center", "right"].map((align) => (
            <button
              key={align}
              type="button"
              onClick={() =>
                handleApplyImageStyle(getCurrentImageWidth(), align)
              }
              className="!px-2 !py-0.5 !bg-white hover:!bg-[#2e7d32] hover:!text-white !border !border-emerald-300 !rounded !capitalize !transition-colors !cursor-pointer"
            >
              {align}
            </button>
          ))}
          <button
            type="button"
            onClick={() => editor.chain().focus().deleteSelection().run()}
            className="!ml-auto !inline-flex !items-center !gap-1 !px-2 !py-0.5 !text-red-600 hover:!bg-red-50 !rounded !border-0 !bg-transparent !cursor-pointer"
            title="Delete selected image"
          >
            <Trash2 size={13} />
          </button>
          <button
            type="button"
            onClick={() => setSelectedImage(false)}
            className="!text-gray-500 hover:!text-gray-800 !p-0.5 !border-0 !bg-transparent !cursor-pointer"
            title="Close image controls"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Editor Surface */}
      <EditorContent editor={editor} />

      <style>{`
        .tiptap-editor-wrapper .ProseMirror {
          min-height: 280px;
          max-height: 520px;
          overflow-y: auto;
          padding: 14px 16px;
          font-size: 14.5px;
          color: #333333;
          line-height: 1.7;
          outline: none;
        }
        .tiptap-editor-wrapper .ProseMirror p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: #94a3b8;
          pointer-events: none;
          height: 0;
        }
        .tiptap-editor-wrapper .ProseMirror h2 {
          font-size: 1.35rem;
          font-weight: 700;
          color: #1e293b;
          margin: 1rem 0 0.5rem;
        }
        .tiptap-editor-wrapper .ProseMirror h3 {
          font-size: 1.125rem;
          font-weight: 700;
          color: #1e293b;
          margin: 0.85rem 0 0.4rem;
        }
        .tiptap-editor-wrapper .ProseMirror p {
          margin-bottom: 0.75rem;
        }
        .tiptap-editor-wrapper .ProseMirror ul {
          list-style-type: disc;
          padding-left: 1.5rem;
          margin-bottom: 0.75rem;
        }
        .tiptap-editor-wrapper .ProseMirror ol {
          list-style-type: decimal;
          padding-left: 1.5rem;
          margin-bottom: 0.75rem;
        }
        .tiptap-editor-wrapper .ProseMirror blockquote {
          border-left: 4px solid #2e7d32;
          background: #f0fdf4;
          padding: 0.75rem 1rem;
          border-radius: 0 8px 8px 0;
          color: #166534;
          font-style: italic;
          margin: 0.9rem 0;
        }
        .tiptap-editor-wrapper .ProseMirror a {
          color: #2e7d32;
          text-decoration: underline;
        }
        .tiptap-editor-wrapper .ProseMirror img {
          max-width: 100%;
          height: auto;
          border-radius: 8px;
          cursor: pointer;
        }
        .tiptap-editor-wrapper .ProseMirror img.ProseMirror-selectednode {
          outline: 2px solid #2e7d32;
          outline-offset: 2px;
        }
        .tiptap-editor-wrapper .ProseMirror table {
          width: 100%;
          border-collapse: collapse;
          margin: 1rem 0;
          table-layout: auto;
        }
        .tiptap-editor-wrapper .ProseMirror th,
        .tiptap-editor-wrapper .ProseMirror td {
          border: 1px solid #cbd5e1;
          padding: 8px 12px;
          min-width: 80px;
          vertical-align: top;
        }
        .tiptap-editor-wrapper .ProseMirror th {
          background-color: #e8f5e9;
          color: #1b5e20;
          font-weight: 700;
          text-align: left;
        }
        .tiptap-editor-wrapper .ProseMirror .selectedCell::after {
          background: rgba(46, 125, 50, 0.12);
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
        }
        .tiptap-editor-wrapper .ProseMirror td,
        .tiptap-editor-wrapper .ProseMirror th {
          position: relative;
        }
        .tiptap-editor-wrapper .ProseMirror iframe {
          max-width: 100%;
          border-radius: 10px;
          margin: 1rem auto;
          display: block;
        }
      `}</style>
    </div>
  );
};

export default TiptapEditor;

