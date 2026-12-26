'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from '@/lib/auth-client';
import { getMyProfile } from '@/lib/api';
import Container from '@/components/layout/Container';
import Skeleton from '@/components/shared/Skeleton';
import ProfileForm from '@/components/profile/ProfileForm';

export default function EditProfilePage() {
  const { data: session, isPending } = useSession();
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const signedIn = !!session;

  useEffect(() => {
    if (!signedIn) return;
    let cancelled = false;
    getMyProfile()
      .then(result => {
        if (!cancelled) setData(result);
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
        <p className="text-text-muted">Sign in to edit your profile.</p>
        <Link href="/sign-in?next=/profile/edit" className="btn btn-primary">
          Sign in
        </Link>
      </Container>
    );
  }

  return (
    <Container className="max-w-xl py-6 sm:py-10">
      <h1 className="font-display text-3xl text-text sm:text-4xl">Edit profile</h1>
      <p className="mt-2 text-sm text-text-muted">
        This is shown on your public page and on every article you publish.
      </p>

      <div className="mt-8">
        {error ? (
          <p className="text-text-muted">Your profile could not be loaded.</p>
        ) : !data ? (
          <div className="space-y-4">
            <Skeleton className="h-24 w-24 rounded-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : (
          <ProfileForm initial={data.profile} defaults={data.defaults} />
        )}
      </div>
    </Container>
  );
}
