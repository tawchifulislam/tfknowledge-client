import Link from 'next/link';
import ResearchScene from '@/components/3d/ResearchScene';

export default function Hero() {
  return (
    <section className="grid items-center gap-6 py-8 sm:py-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10 lg:py-16">
      <div className="text-center lg:text-left">
        <h1 className="font-display mx-auto max-w-xl text-[2.6rem] leading-[1.1] text-text sm:text-6xl lg:mx-0">
          A quiet corner for curious minds
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-pretty text-base leading-relaxed text-text-muted sm:text-lg lg:mx-0">
          <span className="block text-text">
            A Bangladeshi platform for history, literature, and thoughtful discourse—open to free
            thought.
          </span>
          <span className="mt-3 block">
            Back your work with sources, publish under your own name, and join the conversation.
          </span>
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

      <ResearchScene />
    </section>
  );
}
