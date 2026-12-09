import { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import Link from "@tiptap/extension-link";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  RemoveFormatting,
  Underline as UnderlineIcon,
} from "lucide-react";

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function toEditorHtml(value) {
  if (Array.isArray(value)) {
    return value.map((paragraph) => `<p>${escapeHtml(String(paragraph))}</p>`).join("");
  }
  const text = String(value || "");
  if (!text.trim()) return "";
  if (/<(p|h[1-6]|ul|ol|li|strong|em|b|i|u|s|blockquote|a|br)(?:\s|>)/i.test(text)) return text;
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

function ToolButton({ editor, label, active, onClick, children }) {
  return (
    <button
      type="button"
      className={`rich-text-tool ${active ? "is-active" : ""}`}
      aria-label={label}
      aria-pressed={Boolean(active)}
      title={label}
      disabled={!editor}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export default function RichTextEditor({ id, label, ariaLabel, value, onChange, placeholder, editorRef }) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] } }),
      Link.configure({ openOnClick: false }),
      Underline,
    ],
    content: toEditorHtml(value),
    editorProps: {
      attributes: {
        id,
        "aria-label": ariaLabel || "Rich text editor",
      },
    },
    onUpdate: ({ editor: currentEditor }) => onChange(currentEditor.getHTML()),
  });

  useEffect(() => {
    if (!editorRef) return undefined;
    editorRef.current = editor;
    return () => {
      if (editorRef.current === editor) editorRef.current = null;
    };
  }, [editor, editorRef]);

  useEffect(() => {
    if (!editor) return;
    const content = toEditorHtml(value);
    if (editor.getHTML() !== content) editor.commands.setContent(content, false);
  }, [editor, value]);

  function setLink() {
    if (!editor) return;
    const currentHref = editor.getAttributes("link").href || "";
    const href = window.prompt("Enter the link URL", currentHref);
    if (href === null) return;
    if (!href.trim()) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: href.trim() }).run();
  }

  return (
    <div className="rich-text-field">
      {label && (
        <label htmlFor={id} className="field-title">
          {label}
        </label>
      )}
      <div className="rich-text-editor">
        <div className="rich-text-toolbar" role="toolbar" aria-label={`${ariaLabel || "Text"} formatting`}>
          <ToolButton editor={editor} label="Heading 2" active={editor?.isActive("heading", { level: 2 })} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}>
            <Heading2 size={16} aria-hidden />
          </ToolButton>
          <ToolButton editor={editor} label="Heading 3" active={editor?.isActive("heading", { level: 3 })} onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}>
            <Heading3 size={16} aria-hidden />
          </ToolButton>
          <ToolButton editor={editor} label="Bold" active={editor?.isActive("bold")} onClick={() => editor?.chain().focus().toggleBold().run()}>
            <Bold size={16} aria-hidden />
          </ToolButton>
          <ToolButton editor={editor} label="Italic" active={editor?.isActive("italic")} onClick={() => editor?.chain().focus().toggleItalic().run()}>
            <Italic size={16} aria-hidden />
          </ToolButton>
          <ToolButton editor={editor} label="Underline" active={editor?.isActive("underline")} onClick={() => editor?.chain().focus().toggleUnderline().run()}>
            <UnderlineIcon size={16} aria-hidden />
          </ToolButton>
          <ToolButton editor={editor} label="Bulleted list" active={editor?.isActive("bulletList")} onClick={() => editor?.chain().focus().toggleBulletList().run()}>
            <List size={16} aria-hidden />
          </ToolButton>
          <ToolButton editor={editor} label="Numbered list" active={editor?.isActive("orderedList")} onClick={() => editor?.chain().focus().toggleOrderedList().run()}>
            <ListOrdered size={16} aria-hidden />
          </ToolButton>
          <ToolButton editor={editor} label="Block quote" active={editor?.isActive("blockquote")} onClick={() => editor?.chain().focus().toggleBlockquote().run()}>
            <Quote size={16} aria-hidden />
          </ToolButton>
          <ToolButton editor={editor} label="Add or edit link" active={editor?.isActive("link")} onClick={setLink}>
            <LinkIcon size={16} aria-hidden />
          </ToolButton>
          <ToolButton editor={editor} label="Clear formatting" onClick={() => editor?.chain().focus().unsetAllMarks().clearNodes().run()}>
            <RemoveFormatting size={16} aria-hidden />
          </ToolButton>
        </div>
        <EditorContent editor={editor} />
      </div>
      {placeholder && <p className="field-hint">{placeholder}</p>}
    </div>
  );
}
