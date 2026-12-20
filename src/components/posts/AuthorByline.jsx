import Link from 'next/link';
import Avatar from '@/components/shared/Avatar';
import { cdnImage } from '@/lib/images';
import { IconSeal } from '@/components/shared/icons';
import { BadgePills } from '@/components/profile/BadgeMedal';

// Shown on reader research: who wrote it, and a link to their page.
export default function AuthorByline({ author }) {
  if (!author?.fullName) return null;

  const body = (
    <>
      {author.photo ? (
        <img
          src={cdnImage(author.photo, { w: 120 })}
          alt=""
          referrerPolicy="no-referrer"
          className="h-11 w-11 shrink-0 rounded-full object-cover ring-1 ring-border"
        />
      ) : (
        <Avatar name={author.fullName} size={44} />
      )}
      <span className="min-w-0">
        <span lang="bn" className="block truncate text-sm font-medium text-text">
          {author.fullName}
        </span>
        {author.affiliation && (
          <span lang="bn" className="block truncate text-xs text-text-muted">
            {author.affiliation}
          </span>
        )}
      </span>
    </>
  );

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 text-xs font-medium text-accent">
        <IconSeal size={16} />
        Reader research
      </span>

      {author.hasProfile ? (
        <Link
          href={`/readers/${author.id}`}
          className="flex min-h-11 max-w-full items-center gap-3 rounded-full border border-border bg-surface py-1 pl-1 pr-4 transition-colors hover:bg-surface-2"
        >
          {body}
        </Link>
      ) : (
        <div className="flex max-w-full items-center gap-3">{body}</div>
      )}

      <BadgePills badges={author.badges} size={22} />
    </div>
  );
}
