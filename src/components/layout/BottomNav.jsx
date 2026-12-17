'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, BookOpen, Lightbulb, User, LogIn } from 'lucide-react';
import { useSession } from '@/lib/auth-client';

// On a phone the thumb reaches the bottom of the screen, not the top.
export default function BottomNav() {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();

  // The editor needs the whole screen
  if (pathname.startsWith('/admin/write') || pathname.startsWith('/admin/edit')) {
    return null;
  }

  const items = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/posts', label: 'Posts', icon: BookOpen },
    { href: '/requests', label: 'Requests', icon: Lightbulb },
    session || isPending
      ? { href: '/profile', label: 'Profile', icon: User }
      : { href: '/sign-in', label: 'Sign in', icon: LogIn },
  ];

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden"
    >
      <ul className="glass depth-2 mx-auto flex max-w-md items-stretch justify-between rounded-full border border-border p-1.5">
        {items.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full text-[0.68rem] transition-colors ${
                  active
                    ? 'bg-accent font-medium text-accent-ink'
                    : 'text-text-muted active:bg-surface-2'
                }`}
              >
                <Icon size={19} strokeWidth={active ? 2.3 : 1.8} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
