'use client';

export const firstLines = html => {
  const text = html
    .replace(/<\/(p|h\d|li)>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length <= 180 ? text : `${text.slice(0, 180).replace(/\s+\S*$/, '')}…`;
};

// items: [label, done, selector of the field to jump to]
export default function Readiness({ title, items }) {
  const done = items.filter(([, ok]) => ok).length;
  const next = items.find(([, ok, selector]) => !ok && selector);
  const jump = selector => {
    const field = document.querySelector(selector);
    const target = field?.closest('label') ?? field;
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target?.focus({ preventScroll: true });
  };

  return (
    <section className="rounded-3xl border border-border bg-surface p-4">
      <div className="flex justify-between text-sm">
        <span className="font-medium text-text">{title}</span>
        <span className="text-text-muted">{done} of {items.length}</span>
      </div>
      <progress value={done} max={items.length} aria-label={title} className="mt-2 h-1.5 w-full accent-accent" />
      {next && (
        <button type="button" onClick={() => jump(next[2])} className="mt-3 flex w-full cursor-pointer justify-between text-sm text-accent sm:hidden">
          <span>Next: {next[0]}</span>
          <span aria-hidden="true">→</span>
        </button>
      )}
      <div className="mt-3 hidden flex-wrap gap-2 sm:flex">
        {items.map(([label, ok, selector]) => (
          <button
            key={label}
            type="button"
            disabled={!selector}
            onClick={() => jump(selector)}
            className={`rounded-full px-3 py-1 text-sm ${selector ? 'cursor-pointer' : ''} ${ok ? 'bg-accent-soft text-accent' : 'border border-border text-text-muted'}`}
          >
            {ok ? '✓' : '+'} {label}
          </button>
        ))}
      </div>
    </section>
  );
}
