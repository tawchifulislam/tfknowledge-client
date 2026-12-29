import Link from 'next/link';
import Container from './Container';

const tabs = [
  ['contact', "Contact"],
  ['about', "About"],
  ['guidelines', "Writing guidelines"],
  ['privacy', "Privacy"],
  ['terms', "Terms"],
];

export default function InfoPage({ slug, title, intro, sections }) {
  return (
    <Container className="max-w-3xl py-6 sm:py-10">
      <div>
        <nav aria-label="Information pages" className="flex gap-6 overflow-x-auto border-b border-border text-sm">
          {tabs.map(([key, label]) => (
            <Link
              key={key}
              href={`/${key}`}
              aria-current={key === slug ? 'page' : undefined}
              className={`shrink-0 border-b-2 pb-3 ${key === slug ? 'border-accent font-medium text-text' : 'border-transparent text-text-muted hover:text-text'}`}
            >
              {label}
            </Link>
          ))}
        </nav>
        <h1 className="mt-8 font-display text-3xl text-text sm:text-4xl">{title}</h1>
        <p className="mt-3 text-lg leading-relaxed text-text-muted">{intro}</p>
        <div className="mt-8 divide-y divide-border">
          {sections.map(([heading, body, link]) => (
            <section key={heading} className="grid gap-2 py-6 sm:grid-cols-[12rem_1fr] sm:gap-8">
              <h2 className="font-display text-xl text-text">{heading}</h2>
              <div>
                <p className="leading-loose text-text-muted">{body}</p>
                {link && (
                  <a href={link[1]} className="btn btn-ghost btn-sm mt-3">
                    {link[0]}
                  </a>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
    </Container>
  );
}
