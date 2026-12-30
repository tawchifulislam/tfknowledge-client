'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useSession } from '@/lib/auth-client';
import QuickSearch from './QuickSearch';
import Logo from './Logo';
import Container from './Container';
import ProfileMenu from './ProfileMenu';
import ThemeToggle from './ThemeToggle';
import LanguageToggle from './LanguageToggle';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/articles', label: 'Articles' },
  { href: '/requests', label: 'Requests' },
  { href: '/profile/research/new', label: 'Write' },
];

export default function Navbar() {
  const { data: session, isPending } = useSession();
  const pathname = usePathname();
  const allowed = session ? navLinks : navLinks.filter(link => link.href !== '/profile/research/new');
  const links = allowed.map(link =>
    link.label === 'Write' && session?.user?.role === 'admin' ? { ...link, href: '/admin/write' } : link,
  );
  const listRef = useRef(null);
  const [pill, setPill] = useState(null);
  const [hidden, setHidden] = useState(false);

  // slide the highlight under the current link
  useEffect(() => {
    const movePill = () => {
      const active = listRef.current?.querySelector('[aria-current="page"]');
      setPill(active ? { left: active.offsetLeft, width: active.offsetWidth } : null);
    };
    movePill();
    document.fonts?.ready.then(movePill);
    // re-measure whenever a link changes size: translation, fonts or window
    const observer = new ResizeObserver(movePill);
    if (listRef.current) {
      observer.observe(listRef.current);
      listRef.current.querySelectorAll('a').forEach(link => observer.observe(link));
    }
    return () => observer.disconnect();
  }, [pathname, session]);

  // hide while reading down, return on the way up
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) < 8) return;
      setHidden(y > lastY && y > 160);
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`glass sticky top-0 z-40 border-b border-border pt-[env(safe-area-inset-top)] transition-transform duration-300 focus-within:translate-y-0 ${hidden ? '-translate-y-full' : ''}`}
    >
      <Container className="flex h-14 items-center justify-between sm:h-16">
        <Logo />

        <nav aria-label="Main" className="hidden flex-1 justify-center text-sm sm:flex">
          <div ref={listRef} className="relative flex gap-1">
            {pill && (
              <span
                aria-hidden="true"
                className="absolute inset-y-0 rounded-full bg-surface-2 transition-all duration-300"
                style={pill}
              />
            )}
            {links.map(link => {
              const isActive =
                link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative rounded-full px-4 py-2 transition-colors ${isActive ? 'font-medium text-text' : 'text-text-muted hover:text-text'}`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <QuickSearch />
          <LanguageToggle />
          <ThemeToggle />
          <div className="hidden h-11 min-w-11 items-center sm:flex">
            {isPending ? (
              <div className="h-9 w-9 shimmer rounded-full" />
            ) : session ? (
              <ProfileMenu />
            ) : (
              <Link href="/sign-in" className="btn btn-primary min-h-10 px-5">
                Sign in
              </Link>
            )}
          </div>
        </div>
      </Container>
    </header>
  );
}
