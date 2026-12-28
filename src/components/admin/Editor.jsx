'use client';

import { useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import { toast } from 'sonner';
import { uploadImage } from '@/lib/uploadImage';
import { IconBold, IconItalic, IconH2, IconH3, IconBullets, IconNumbers, IconQuote, IconLink, IconImage, IconUndo, IconRedo, IconSpinner } from '@/components/shared/icons';

const normalizeUrl = value => {
  const url = value.trim();
  if (!url) return null;
  return /^(https?:\/\/|mailto:)/i.test(url) ? url : `https://${url}`;
};

export default function Editor({ content, onChange, language = 'bn' }) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] } }),
      Placeholder.configure({ placeholder: 'Write your article here...' }),
      Link.configure({ openOnClick: false }),
      Image.configure({ allowBase64: false }),
    ],
    content: content || '',
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'article-body tiptap min-h-[420px] focus:outline-none',
        lang: language,
      },
    },
    immediatelyRender: false,
  });

  if (!editor) return null;

  const setLink = () => {
    const url = normalizeUrl(window.prompt('Link address') || '');
    if (url) editor.chain().focus().setLink({ href: url }).run();
  };

  const handleImage = async event => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      editor.chain().focus().setImage({ src: url }).run();
    } catch (err) {
      toast.error(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const text = editor.getText().trim();
  const words = text ? text.split(/\s+/).length : 0;

  return (
    <div className="rounded-2xl border border-border bg-surface">
      <div className="sticky top-14 z-10 flex gap-1 overflow-x-auto sm:flex-wrap [&>*]:shrink-0 rounded-t-2xl border-b border-border bg-surface/95 p-2 backdrop-blur sm:top-16">
        <Tool label="Bold" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}>
          <IconBold size={20} />
        </Tool>
        <Tool label="Italic" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <IconItalic size={20} />
        </Tool>
        <Tool label="Heading" active={editor.isActive('heading', { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
          <IconH2 size={20} />
        </Tool>
        <Tool label="Subheading" active={editor.isActive('heading', { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
          <IconH3 size={20} />
        </Tool>
        <Tool label="Bulleted list" active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()}>
          <IconBullets size={20} />
        </Tool>
        <Tool label="Numbered list" active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
          <IconNumbers size={20} />
        </Tool>
        <Tool label="Quote" active={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
          <IconQuote size={20} />
        </Tool>
        <Tool label="Link" active={editor.isActive('link')} onClick={setLink}>
          <IconLink size={20} />
        </Tool>
        <Tool label="Insert image" onClick={() => fileRef.current?.click()} disabled={uploading}>
          {uploading ? <IconSpinner size={20} className="animate-spin" /> : <IconImage size={20} />}
        </Tool>
        <span className="mx-1 hidden w-px bg-border sm:block" />
        <Tool label="Undo" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()}>
          <IconUndo size={20} />
        </Tool>
        <Tool label="Redo" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()}>
          <IconRedo size={20} />
        </Tool>
        <input ref={fileRef} type="file" accept="image/*" onChange={handleImage} className="hidden" />
      </div>

      {/* appears over selected text on larger screens; phones have their own menu */}
      <BubbleMenu editor={editor} className="z-30 flex gap-1 rounded-xl border border-border bg-surface p-1 shadow-lg max-sm:!hidden">
        <Tool label="Bold" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}>
          <IconBold size={18} />
        </Tool>
        <Tool label="Italic" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <IconItalic size={18} />
        </Tool>
        <Tool label="Heading" active={editor.isActive('heading', { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
          <IconH2 size={18} />
        </Tool>
        <Tool label="Quote" active={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
          <IconQuote size={18} />
        </Tool>
      </BubbleMenu>
      <div className="px-4 py-4 sm:px-6">
        <EditorContent editor={editor} />
      </div>

      <div className="border-t border-border px-4 py-2 text-xs text-text-muted">
        {words} {words === 1 ? 'word' : 'words'}
      </div>
    </div>
  );
}

function Tool({ children, active, onClick, label, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active}
      className={`icon-btn h-10 w-10 rounded-xl ${
        active ? 'bg-accent text-accent-ink hover:bg-accent hover:text-accent-ink' : ''
      }`}
    >
      {children}
    </button>
  );
}
