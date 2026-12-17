import Container from '@/components/layout/Container';
import Skeleton from '@/components/shared/Skeleton';

export default function PostLoading() {
  return (
    <Container className="max-w-3xl py-8 sm:py-12">
      <Skeleton className="aspect-[16/9] w-full rounded-2xl" />
      <Skeleton className="mt-8 h-4 w-40" />
      <Skeleton className="mt-4 h-10 w-3/4" />
      <div className="mt-10 space-y-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-full" />
      </div>
    </Container>
  );
}
