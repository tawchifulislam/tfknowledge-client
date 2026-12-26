'use client';

import { useEffect, useState } from 'react';
import Container from '@/components/layout/Container';
import {
  IconDone,
  IconWarning,
  IconSpinner,
} from '@/components/shared/icons';

// A ten-second check of the sign-in setup. It looks at the three places that
// have to agree (this website, the server, and the Google settings) and says
// which one to fix, so nobody has to guess.
const PROXY_FLAG = process.env.NEXT_PUBLIC_API_PROXY === '1';
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/+$/, '');
const SERVER_URL = (process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/+$/, '');

const readHealth = async url => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);
  try {
    const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    const data = await res.json();
    return data?.status === 'ok' ? data : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
};

export default function StatusPage() {
  const [origin, setOrigin] = useState('');
  const [viaSite, setViaSite] = useState(undefined); // undefined = still checking
  const [direct, setDirect] = useState(undefined);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOrigin(window.location.origin);
    readHealth('/api/health').then(r => !cancelled && setViaSite(r));
    if (SERVER_URL) {
      readHealth(`${SERVER_URL}/api/health`).then(r => !cancelled && setDirect(r));
    } else {
      setDirect(null);
    }
    return () => {
      cancelled = true;
    };
  }, []);

  const mode = viaSite?.cookies || direct?.cookies;

  const checks = [
    {
      title: 'This website was built with proxy mode on',
      state: PROXY_FLAG ? 'ok' : 'bad',
      fix: 'On Vercel, add NEXT_PUBLIC_API_PROXY = 1 under Environment Variables (tick Production), then redeploy with "Use existing Build Cache" switched off.',
    },
    {
      title: 'NEXT_PUBLIC_SITE_URL is this website\u2019s address',
      state: !origin ? 'wait' : SITE_URL === origin ? 'ok' : 'bad',
      detail: SITE_URL ? `Set to ${SITE_URL}` : 'Not set',
      fix: `Set NEXT_PUBLIC_SITE_URL to ${origin || 'your website address'} (no slash at the end) on Vercel and redeploy.`,
    },
    {
      title: 'This website can reach the server through its own address',
      state: viaSite === undefined ? 'wait' : viaSite ? 'ok' : 'bad',
      detail: `${origin}/api/health`,
      fix: 'The website is not forwarding /api yet. This is almost always the first item above: the new setting is not in the deployed build.',
    },
    {
      title: 'The server is in first-party cookie mode',
      state: mode === undefined ? 'wait' : mode === 'first-party' ? 'ok' : 'bad',
      detail: mode ? `Server says: ${mode}` : 'Server did not answer',
      fix: `On Render, set BETTER_AUTH_URL to ${origin || 'your website address'} (the same as CLIENT_URL), save, and let the server restart.`,
    },
  ];

  const waiting = checks.some(c => c.state === 'wait');
  const allOk = checks.every(c => c.state === 'ok');
  const firstBad = checks.find(c => c.state === 'bad');

  return (
    <Container className="max-w-xl py-6 sm:py-10">
      <h1 className="font-display text-3xl text-text sm:text-4xl">Sign-in check</h1>
      <p className="mt-2 text-sm text-text-muted">
        Sign-in keeps working with blocked third-party cookies when all four lines
        below are green. The server can take up to a minute to wake up.
      </p>

      <ul className="mt-8 space-y-3">
        {checks.map(check => (
          <li
            key={check.title}
            className="flex gap-3 rounded-2xl border border-border bg-surface p-4"
          >
            <span className="mt-0.5 shrink-0">
              {check.state === 'ok' ? (
                <IconDone size={24} className="text-accent" />
              ) : check.state === 'bad' ? (
                <IconWarning size={24} className="text-destructive" />
              ) : (
                <IconSpinner size={24} className="animate-spin text-text-muted" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-text">{check.title}</p>
              {check.detail && (
                <p className="mt-0.5 break-all text-xs text-text-muted">{check.detail}</p>
              )}
              {check.state === 'bad' && (
                <p className="mt-2 text-sm text-text-muted">{check.fix}</p>
              )}
            </div>
          </li>
        ))}
      </ul>

      <p
        className={`mt-6 rounded-2xl p-4 text-sm ${
          allOk ? 'bg-accent-soft text-accent' : 'bg-surface-2 text-text-muted'
        }`}
      >
        {waiting
          ? 'Checking...'
          : allOk
            ? 'Everything is set. Sign in now: it works even with third-party cookies blocked.'
            : `Start with this one: ${firstBad?.title}.`}
      </p>
    </Container>
  );
}
