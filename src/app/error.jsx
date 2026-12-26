'use client';

import Container from '@/components/layout/Container';

export default function GlobalError({ reset }) {
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <h1 className="font-display text-3xl text-text sm:text-4xl">This page did not load</h1>
      <p className="mt-3 max-w-sm text-text-muted">
        The server may still be waking up. Wait a few seconds and try again.
      </p>
      <button onClick={reset} className="btn btn-primary mt-6">
        Try again
      </button>
    </Container>
  );
}
