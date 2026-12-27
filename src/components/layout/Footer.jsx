'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from './Logo';
import Container from './Container';

const socialLinks = [
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/ThirstyForKnowledge26',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
        <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    href: '#',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
        <path d="M12 2c-2.716 0-3.056.012-4.123.06-1.064.049-1.79.218-2.427.465a4.902 4.902 0 0 0-1.771 1.153A4.902 4.902 0 0 0 2.526 5.45c-.247.637-.416 1.363-.465 2.427C2.012 8.944 2 9.284 2 12s.012 3.056.06 4.123c.049 1.064.218 1.79.465 2.427a4.902 4.902 0 0 0 1.153 1.771 4.902 4.902 0 0 0 1.771 1.153c.637.247 1.363.416 2.427.465C8.944 21.988 9.284 22 12 22s3.056-.012 4.123-.06c1.064-.049 1.79-.218 2.427-.465a4.902 4.902 0 0 0 1.771-1.153 4.902 4.902 0 0 0 1.153-1.771c.247-.637.416-1.363.465-2.427.048-1.067.06-1.407.06-4.123s-.012-3.056-.06-4.123c-.049-1.064-.218-1.79-.465-2.427a4.902 4.902 0 0 0-1.153-1.771A4.902 4.902 0 0 0 18.55 2.526c-.637-.247-1.363-.416-2.427-.465C15.056 2.012 14.716 2 12 2zm0 1.802c2.67 0 2.986.01 4.04.059.976.045 1.505.207 1.858.344.467.182.8.399 1.15.748.35.35.566.683.748 1.15.137.353.3.882.344 1.858.048 1.054.059 1.37.059 4.04s-.01 2.986-.059 4.04c-.045.976-.207 1.505-.344 1.858a3.098 3.098 0 0 1-.748 1.15 3.098 3.098 0 0 1-1.15.748c-.353.137-.882.3-1.858.344-1.054.048-1.37.059-4.04.059s-2.986-.01-4.04-.059c-.976-.045-1.505-.207-1.858-.344a3.098 3.098 0 0 1-1.15-.748 3.098 3.098 0 0 1-.748-1.15c-.137-.353-.3-.882-.344-1.858-.048-1.054-.059-1.37-.059-4.04s.01-2.986.059-4.04c.045-.976.207-1.505.344-1.858.182-.467.399-.8.748-1.15.35-.35.683-.566 1.15-.748.353-.137.882-.3 1.858-.344 1.054-.048 1.37-.059 4.04-.059zm0 3.063a5.135 5.135 0 1 0 0 10.27 5.135 5.135 0 0 0 0-10.27zm0 8.468a3.333 3.333 0 1 1 0-6.666 3.333 3.333 0 0 1 0 6.666zm6.538-8.671a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 0 1 2.4 0z" />
      </svg>
    ),
  },
  {
    label: 'YouTube',
    href: '#',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
];

const motto = 'মুক্তচিন্তায় জ্ঞানচর্চা, লিখুন নিজের নামে';
const pages = [
  { href: '/about', label: 'About' },
  { href: '/guidelines', label: 'Writing guidelines' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
];

const groups = [
  ['Platform', pages.slice(0, 2)],
  ['Policies', pages.slice(2)],
];

export default function Footer() {
  const isHome = usePathname() === '/';
  // links that are still "#" placeholders are not shown
  const links = socialLinks.filter(link => link.href && link.href !== '#');
  const year = new Date().getFullYear();
  const social = links.map(({ label, href, icon }) => (
    <a
      key={label}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-text-muted transition-colors hover:text-accent"
    >
      {icon}
    </a>
  ));

  return (
    <footer>
      {/* phones: app-like, a short sign-off on the home screen only */}
      <div className="px-4 pb-28 sm:hidden">
        {isHome && (
          <div className="flex flex-col items-center gap-3 pt-10 text-center">
            <p lang="bn" className="font-display text-lg text-text">
              {motto}
            </p>
            <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
              {pages.map(page => (
                <Link key={page.href} href={page.href} className="py-1 text-text-muted">
                  {page.label}
                </Link>
              ))}
            </nav>
            <div className="flex gap-2">{social}</div>
            <p className="text-xs text-text-muted">&copy; {year} Thirsty for Knowledge</p>
          </div>
        )}
      </div>

      <div className="mt-20 hidden border-t border-border bg-surface sm:block">
        <Container className="py-10">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-[2fr_1fr_1fr_auto]">
            <div className="space-y-3">
              <Logo />
              <p className="max-w-xs text-sm text-text-muted">
                History, literature and thoughtful discourse from Bangladesh.
              </p>
            </div>
            {groups.map(([title, list]) => (
              <nav key={title} aria-label={title} className="text-sm">
                <p className="font-medium text-text">{title}</p>
                <ul className="mt-3 space-y-2">
                  {list.map(page => (
                    <li key={page.href}>
                      <Link href={page.href} className="text-text-muted hover:text-accent">
                        {page.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
            <div className="flex items-start gap-2">{social}</div>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
            <p lang="bn" className="font-display text-lg text-text">
              {motto}
            </p>
            <p className="text-xs text-text-muted">&copy; {year} Thirsty for Knowledge</p>
          </div>
        </Container>
      </div>
    </footer>
  );
}
