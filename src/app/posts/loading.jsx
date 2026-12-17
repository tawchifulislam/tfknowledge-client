import Container from '@/components/layout/Container';
import Skeleton from '@/components/shared/Skeleton';

export default function PostsLoading() {
  return (
    <Container className="py-8 sm:py-12">
      <Skeleton className="h-12 w-40" />
      <Skeleton className="mt-6 h-12 w-full rounded-full" />

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="rounded-2xl border border-border bg-surface p-3">
            <Skeleton className="aspect-[16/10] w-full rounded-xl" />
            <Skeleton className="mt-4 h-3 w-24" />
            <Skeleton className="mt-3 h-6 w-3/4" />
            <Skeleton className="mt-3 h-4 w-full" />
          </div>
        ))}
      </div>
    </Container>
  );
}
