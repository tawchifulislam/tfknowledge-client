import Link from 'next/link';
import Container from '@/components/layout/Container';

export default function NotFound() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <span className="font-display text-7xl text-accent">404</span>
      <h1 className="mt-4 font-display text-3xl text-text">
        This page went missing
      </h1>
      <p className="mt-3 max-w-sm text-text-muted">
        The page you are looking for does not exist or has moved.
      </p>
      <Link href="/" className="btn btn-primary mt-6">
        Back to home
      </Link>
    </Container>
  );
}
