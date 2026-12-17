'use client';

import { useSession } from '@/lib/auth-client';
import Container from '@/components/layout/Container';
import Skeleton from '@/components/shared/Skeleton';

// Hides admin screens from everyone else. This is only for a clean screen:
// the server checks the admin role on every admin request, so it is the
// server, not this component, that keeps the data safe.
export default function AdminGate({ children }) {
  const { data: session, isPending } = useSession();

  if (isPending) {
    return (
      <Container className="max-w-3xl py-12">
        <Skeleton className="h-10 w-1/2" />
      </Container>
    );
  }

  if (!session || session.user.role !== 'admin') {
    return (
      <Container className="py-20 text-center">
        <p className="text-text-muted">You do not have access to this page.</p>
      </Container>
    );
  }

  return children;
}
