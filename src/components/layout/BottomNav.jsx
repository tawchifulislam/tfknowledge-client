'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  IconHome,
  IconPosts,
  IconIdea,
  IconWrite,
  IconUser,
  IconSignIn,
} from '@/components/shared/icons';
import { useSession } from '@/lib/auth-client';

// On a phone the thumb reaches the bottom of the screen, not the top.
// One highlight slides between the tabs instead of jumping.
export default function BottomNav() {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();

  // The editor needs the whole screen
  const fullScreen =
    pathname.startsWith('/admin/write') ||
    pathname.startsWith('/admin/edit') ||
    pathname.startsWith('/admin/review/') ||
    pathname === '/profile/research/new' ||
    /^\/profile\/research\/[^/]+$/.test(pathname);
  if (fullScreen) return null;

  const items = [
    { href: '/', label: 'Home', icon: IconHome },
    { href: '/articles', label: 'Articles', icon: IconPosts },
    session && { href: session?.user?.role === 'admin' ? '/admin/write' : '/profile/research/new', label: 'Write', icon: IconWrite },
    { href: '/requests', label: 'Requests', icon: IconIdea },
    session || isPending
      ? { href: '/profile', label: 'Profile', icon: IconUser }
      : { href: '/sign-in', label: 'Sign in', icon: IconSignIn },
  ].filter(Boolean);

  const activeIndex = items.findIndex(({ href }) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href),
  );

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden"
    >
      <ul className="glass depth-2 relative mx-auto flex max-w-md items-stretch rounded-full border border-border p-1.5">
        <span
          aria-hidden="true"
          className="btn-primary pointer-events-none absolute inset-y-1.5 left-1.5 rounded-full transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            width: `calc((100% - 0.75rem) / ${items.length})`,
            transform: `translateX(${Math.max(activeIndex, 0) * 100}%)`,
            opacity: activeIndex < 0 ? 0 : 1,
          }}
        />
        {items.map(({ href, label, icon: Icon }, index) => {
          const active = index === activeIndex;
          return (
            <li key={href} className="relative flex-1">
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full text-[0.68rem] transition-colors duration-300 ${
                  active ? 'font-medium text-accent-ink' : 'text-text-muted active:text-text'
                }`}
              >
                <Icon size={22} weight={active ? 'fill' : 'duotone'} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
