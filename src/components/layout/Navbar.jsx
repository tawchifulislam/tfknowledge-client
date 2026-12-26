'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from '@/lib/auth-client';
import Logo from './Logo';
import Container from './Container';
import ProfileMenu from './ProfileMenu';
import ThemeToggle from './ThemeToggle';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/articles', label: 'Articles' },
  { href: '/requests', label: 'Requests' },
  { href: '/profile/research/new', label: 'Write' },
];

export default function Navbar() {
  const { data: session, isPending } = useSession();
  const pathname = usePathname();

  return (
    <header className="glass sticky top-0 z-40 border-b border-border pt-[env(safe-area-inset-top)]">
      <Container className="flex h-14 items-center justify-between sm:h-16">
        <Logo />

        <nav
          aria-label="Main"
          className="hidden flex-1 justify-center gap-1 text-sm sm:flex"
        >
          {navLinks.map(link => {
            const isActive =
              link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={`rounded-full px-4 py-2 transition-colors ${
                  isActive
                    ? 'bg-surface-2 font-medium text-text'
                    : 'text-text-muted hover:text-text'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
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
