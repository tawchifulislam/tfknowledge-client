'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { IconSpinner } from '@/components/shared/icons';
import { signIn } from '@/lib/auth-client';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || '';

// Only same-site paths are accepted, so the link cannot send people elsewhere.
const safeNext = value =>
  typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')
    ? value
    : '/';

export default function SignInButtons() {
  const params = useSearchParams();
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await signIn.social({
        provider: 'google',
        callbackURL: `${SITE_URL}${safeNext(params.get('next'))}`,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleGoogleSignIn}
      disabled={loading}
      className="btn btn-ghost w-full"
    >
      {loading && <IconSpinner size={16} className="animate-spin" />}
      Continue with Google
    </button>
  );
}
