import Link from 'next/link';
import ManuscriptScene from '@/components/3d/ManuscriptScene';

export default function Hero() {
  return (
    <section className="grid items-center gap-6 py-8 sm:py-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10 lg:py-16">
      <div className="text-center lg:text-left">
        <h1 className="font-display mx-auto max-w-xl text-[2.6rem] leading-[1.1] text-text sm:text-6xl lg:mx-0">
          A quiet corner for curious minds
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-base text-text-muted sm:text-lg lg:mx-0">
          Articles on history and literature, written with sources. Read, join the
          discussion, and tell us which topic to examine next.
        </p>
        <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center lg:justify-start">
          <Link href="/posts" className="btn btn-primary">
            Read articles
          </Link>
          <Link href="/profile/research/new" className="btn btn-ghost">
            Write an article
          </Link>
        </div>
      </div>

      <ManuscriptScene />
    </section>
  );
}
