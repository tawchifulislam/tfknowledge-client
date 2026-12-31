'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useSession } from '@/lib/auth-client';

const KEY = 'tfk-signin-prompt';
const WAIT_DAYS = 7;

// Invites guests to sign in once the opening has finished. "Not now" hides it for a week.
export default function SignInPrompt() {
  const { data: session, isPending } = useSession();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const guest = !isPending && !session;

  useEffect(() => {
    if (!guest || pathname !== '/') return;
    let seen = 0;
    try {
      seen = Number(localStorage.getItem(KEY)) || 0;
    } catch {}
    if (Date.now() - seen < WAIT_DAYS * 86400000) return;
    const delay = document.documentElement.dataset.curtain === 'play' ? 3600 : 1500;
    const timer = setTimeout(() => setOpen(true), delay);
    return () => clearTimeout(timer);
  }, [guest, pathname]);

  const dismiss = () => {
    setOpen(false);
    try {
      localStorage.setItem(KEY, String(Date.now()));
    } catch {}
  };

  if (!open || !guest || pathname !== '/') return null;

  return (
    <aside role="dialog" aria-label="Sign in" className="signin-prompt fixed inset-x-3 bottom-24 z-50 rounded-2xl border border-border bg-surface p-5 shadow-2xl sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-96">
      <h2 className="font-display text-xl text-text">Join the conversation</h2>
      <p className="mt-1 text-sm leading-relaxed text-text-muted">
        Sign in to comment, suggest topics and publish under your own name.
      </p>
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" onClick={dismiss} className="btn btn-ghost btn-sm">
          Not now
        </button>
        <Link href="/sign-in" onClick={dismiss} className="btn btn-primary btn-sm">
          Sign in
        </Link>
      </div>
    </aside>
  );
}
