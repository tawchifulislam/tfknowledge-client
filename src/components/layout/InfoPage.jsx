import Link from 'next/link';
import Container from './Container';
import { IconIdea, IconPosts, IconScroll, IconSeal, IconWrite } from '@/components/shared/icons';

const tabs = [
  ['about', 'About'],
  ['guidelines', 'Guidelines'],
  ['privacy', 'Privacy'],
  ['terms', 'Terms'],
];
const icons = { idea: IconIdea, posts: IconPosts, scroll: IconScroll, seal: IconSeal, write: IconWrite };
const card = 'depth-1 rounded-3xl border border-border bg-surface p-5 sm:p-6';

function Badge({ name }) {
  const Icon = icons[name];
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
      <Icon size={22} />
    </span>
  );
}

export default function InfoPage({ slug, title, intro, sections, highlights = [], grid = false, updated }) {
  return (
    <Container className="max-w-5xl py-6 sm:py-10">
      <nav aria-label="Information pages" className="flex gap-1 overflow-x-auto text-sm">
        {tabs.map(([key, label]) => (
          <Link
            key={key}
            href={`/${key}`}
            aria-current={key === slug ? 'page' : undefined}
            className={`shrink-0 rounded-full px-4 py-2 ${key === slug ? 'bg-accent-soft font-medium text-accent' : 'text-text-muted hover:text-text'}`}
          >
            {label}
          </Link>
        ))}
      </nav>

      <header className="mt-4 rounded-3xl border border-border bg-gradient-to-br from-accent-soft to-surface px-5 py-8 sm:px-10 sm:py-12">
        <h1 className="font-display text-3xl text-text sm:text-5xl">{title}</h1>
        <p className="mt-3 max-w-xl leading-relaxed text-text-muted sm:text-lg">{intro}</p>
        {updated && <p className="mt-4 text-xs text-text-muted">Last updated: {updated}</p>}
      </header>

      {highlights.length > 0 && (
        <ul className="mt-6 grid gap-3 sm:grid-cols-3">
          {highlights.map(([icon, text]) => (
            <li key={text} className={`${card} flex items-center gap-3 text-sm text-text`}>
              <Badge name={icon} />
              {text}
            </li>
          ))}
        </ul>
      )}

      {grid ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {sections.map(([heading, body, icon]) => (
            <section key={heading} className={card}>
              <Badge name={icon} />
              <h2 className="mt-4 font-display text-xl text-text">{heading}</h2>
              <p className="mt-2 leading-relaxed text-text-muted">{body}</p>
            </section>
          ))}
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[14rem_1fr]">
          <nav aria-label="On this page" className="hidden self-start lg:sticky lg:top-24 lg:block">
            <ul className="space-y-1 border-l border-border text-sm">
              {sections.map(([heading], i) => (
                <li key={heading}>
                  <a href={`#section-${i + 1}`} className="block py-1.5 pl-4 text-text-muted hover:text-accent">
                    {heading}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className={`${card} divide-y divide-border`}>
            {sections.map(([heading, body], i) => (
              <section key={heading} id={`section-${i + 1}`} className="py-6 first:pt-1 last:pb-1">
                <h2 className="flex items-baseline gap-3 font-display text-xl text-text">
                  <span className="text-base text-accent">{i + 1}.</span>
                  {heading}
                </h2>
                <p className="mt-2 leading-relaxed text-text-muted">{body}</p>
              </section>
            ))}
          </div>
        </div>
      )}

      <div className={`${card} mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between`}>
        <p lang="bn" className="font-display text-xl text-text">
          মুক্তচিন্তায় জ্ঞানচর্চা, লিখুন নিজের নামে
        </p>
        <Link href="/profile/research/new" className="btn btn-primary">
          Write an article
        </Link>
      </div>
    </Container>
  );
}
