import Link from 'next/link';

const TABS = [
  { value: '', label: 'All' },
  { value: 'article', label: 'Essays' },
  { value: 'research', label: 'Reader research' },
];

// Server-rendered links: no JavaScript is needed to switch.
export default function KindTabs({ active = '', q = '', tag = '' }) {
  const href = value => {
    const params = new URLSearchParams();
    if (value) params.set('kind', value);
    if (q) params.set('q', q);
    if (tag) params.set('tag', tag);
    const text = params.toString();
    return text ? `/posts?${text}` : '/posts';
  };

  return (
    <div
      role="tablist"
      aria-label="Kind of post"
      className="depth-1 mt-6 inline-flex rounded-full border border-border bg-surface p-1"
    >
      {TABS.map(tab => {
        const selected = tab.value === active;
        return (
          <Link
            key={tab.value || 'all'}
            href={href(tab.value)}
            scroll={false}
            role="tab"
            aria-selected={selected}
            className={`inline-flex min-h-10 items-center rounded-full px-4 text-sm transition-colors duration-300 ${
              selected
                ? 'bg-accent text-accent-ink shadow-sm'
                : 'text-text-muted hover:text-text'
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
