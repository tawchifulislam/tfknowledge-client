import Link from 'next/link';

const TABS = [
  { value: '', label: 'All' },
  { value: 'article', label: 'Essays' },
  { value: 'research', label: 'Research' },
];

// Server-rendered links, with one highlight that slides to the chosen tab.
export default function KindTabs({ active = '', q = '', tag = '' }) {
  const href = value => {
    const params = new URLSearchParams();
    if (value) params.set('kind', value);
    if (q) params.set('q', q);
    if (tag) params.set('tag', tag);
    const text = params.toString();
    return text ? `/posts?${text}` : '/posts';
  };

  const activeIndex = Math.max(
    0,
    TABS.findIndex(tab => tab.value === active),
  );

  return (
    <div
      role="tablist"
      aria-label="Kind of post"
      className="relative grid w-full grid-cols-3 rounded-full bg-surface-2 p-1 sm:w-auto sm:min-w-72"
    >
      <span
        aria-hidden="true"
        className="btn-primary pointer-events-none absolute inset-y-1 left-1 rounded-full transition-transform duration-500 ease-[cubic-bezier(0.34,1.3,0.64,1)]"
        style={{
          width: 'calc((100% - 0.5rem) / 3)',
          transform: `translateX(${activeIndex * 100}%)`,
        }}
      />
      {TABS.map(tab => {
        const selected = tab.value === active;
        return (
          <Link
            key={tab.value || 'all'}
            href={href(tab.value)}
            scroll={false}
            role="tab"
            aria-selected={selected}
            className={`relative z-10 flex min-h-11 items-center justify-center rounded-full text-sm transition-colors duration-300 ${
              selected ? 'font-medium text-accent-ink' : 'text-text-muted'
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
