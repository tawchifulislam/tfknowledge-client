import { Suspense } from 'react';
import SignInButtons from '@/components/auth/SignInButtons';
import Container from '@/components/layout/Container';

export const metadata = { title: 'Sign in' };

export default function SignInPage() {
  return (
    <Container className="flex min-h-[70vh] items-center justify-center">
      <div className="depth-2 w-full max-w-sm rounded-3xl border border-border bg-surface p-8 text-center">
        <h1 className="font-display text-3xl text-text sm:text-4xl">Welcome back</h1>
        <p className="mt-3 text-sm text-text-muted">
          Sign in to like articles, join the discussion, and request topics.
        </p>

        <div className="mt-8">
          <Suspense fallback={null}>
            <SignInButtons />
          </Suspense>
        </div>
      </div>
    </Container>
  );
}
