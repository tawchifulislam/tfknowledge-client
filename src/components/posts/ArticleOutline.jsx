'use client';

import { useEffect, useState } from 'react';

// Builds a table of contents from the article. Older articles typed their
// headings ("৩। ...") and dividers ("_____") as plain paragraphs, so those
// are recognised and styled too. The stored text is not changed.
export default function ArticleOutline() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const body = document.getElementById('article-body');
    if (!body) return;
    const found = [];
    body.querySelectorAll('h2, h3, p').forEach(node => {
      const text = node.textContent.trim();
      const isParagraph = node.tagName === 'P';
      if (isParagraph && /^[_—–-]{6,}$/.test(text)) {
        node.classList.add('auto-divider');
        return;
      }
      if (isParagraph && !(/^[০-৯0-9]{1,2}\s*।/.test(text) && text.length < 90)) return;
      if (!text) return;
      if (isParagraph) {
        node.classList.add('auto-heading');
        node.setAttribute('role', 'heading');
        node.setAttribute('aria-level', '2');
      }
      node.id ||= `part-${found.length + 1}`;
      found.push({ id: node.id, text });
    });
    const frame = requestAnimationFrame(() => setItems(found));
    return () => cancelAnimationFrame(frame);
  }, []);

  if (items.length < 2) return null;
  return (
    <nav aria-label="Contents" className="fixed left-[calc(50%+25rem)] top-28 hidden max-h-[70vh] w-52 overflow-y-auto border-l border-border xl:block">
      {items.map(item => (
        <a key={item.id} href={`#${item.id}`} className="block py-1.5 pl-4 text-sm text-text-muted hover:text-accent">
          {item.text}
        </a>
      ))}
    </nav>
  );
}
