'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/auth-client';
import { getMyProfile, getResearchCriteria } from '@/lib/api';
import Container from '@/components/layout/Container';
import Skeleton from '@/components/shared/Skeleton';
import ResearchForm from '@/components/research/ResearchForm';

export default function NewResearchPage() {
  const { data: session, isPending } = useSession();
  const [state, setState] = useState(null);
  const [error, setError] = useState(false);
  const signedIn = !!session;
  const router = useRouter();
  const isAdmin = session?.user?.role === 'admin';

  useEffect(() => {
    if (isAdmin) router.replace('/admin/write');
  }, [isAdmin, router]);

  useEffect(() => {
    if (!signedIn) return;
    let cancelled = false;
    Promise.all([getMyProfile(), getResearchCriteria()])
      .then(([profile, criteria]) => {
        if (!cancelled) setState({ profile, criteria });
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [signedIn]);

  if (!isPending && !session) {
    return (
      <Container className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
        <p className="text-text-muted">Sign in to write research.</p>
        <Link href="/sign-in?next=/profile/research/new" className="btn btn-primary">
          Sign in
        </Link>
      </Container>
    );
  }

  return (
    <Container className="max-w-7xl py-6 sm:py-10">
      <h1 className="font-display text-3xl text-text sm:text-4xl">New article</h1>
      <div className="mt-6">
        {error ? (
          <p className="text-text-muted">This page could not load. Try again in a moment.</p>
        ) : !state ? (
          <div className="space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : (
          <ResearchForm
            post={null}
            criteria={state.criteria}
            profileReady={state.profile.canSubmitResearch}
          />
        )}
      </div>
    </Container>
  );
}
