'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { createAuthClient } from 'better-auth/react';

// Proxy mode (see lib/api.js): with no baseURL the client talks to this
// website's own /api/auth, which Next.js forwards to the server.
const PROXY = process.env.NEXT_PUBLIC_API_PROXY === '1';

export const authClient = createAuthClient(
  PROXY ? {} : { baseURL: process.env.NEXT_PUBLIC_SERVER_URL },
);

export const { signIn, signOut } = authClient;

const HINT = 'tfk-user-hint';
const readHint = () => {
  try {
    return localStorage.getItem(HINT);
  } catch {
    return null;
  }
};
const noSubscribe = () => () => {};

export function useSession() {
  const session = authClient.useSession();
  const { data, isPending, error, refetch } = session;
  const hint = useSyncExternalStore(noSubscribe, readHint, () => null);
  // false on the server and during hydration, so the first paint matches
  const mounted = useSyncExternalStore(noSubscribe, () => true, () => false);

  useEffect(() => {
    try {
      if (data?.user) localStorage.setItem(HINT, JSON.stringify({ user: data.user }));
      // a clear "nobody is signed in" answer (signed out or expired) forgets the hint
      else if (!isPending && !error) localStorage.removeItem(HINT);
    } catch {}
  }, [data, isPending, error]);

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => refetch?.(), 5000);
    return () => clearTimeout(timer);
  }, [error, refetch]);

  if (!mounted) return { ...session, data: null, isPending: true };
  if (!data && (isPending || error) && hint) {
    try {
      return { ...session, data: JSON.parse(hint), isPending: false };
    } catch {}
  }
  return session;
}
