import Link from 'next/link';
import Avatar from '@/components/shared/Avatar';
import { BadgePills } from '@/components/profile/BadgeMedal';
import { cdnImage } from '@/lib/images';
import { IconAffiliation, IconResearching, IconNext } from '@/components/shared/icons';

// "About the author" at the end of a reader's article: name, institution,
// bio and interests, with a link to their full page.
export default function AuthorCard({ author }) {
  if (!author?.fullName) return null;

  return (
    <section
      aria-label="About the author"
      className="mt-12 rounded-3xl border border-border bg-surface p-5 sm:p-6"
    >
      <p className="mb-4 text-sm font-medium text-text-muted">
        About the author
      </p>

      <div className="flex items-start gap-4">
        {author.photo ? (
          <img
            src={cdnImage(author.photo, { w: 160 })}
            alt=""
            referrerPolicy="no-referrer"
            loading="lazy"
            className="h-14 w-14 shrink-0 rounded-full object-cover ring-1 ring-border"
          />
        ) : (
          <Avatar name={author.fullName} size={56} />
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <h2 lang="bn" className="font-display text-2xl leading-tight text-text">
              {author.fullName}
            </h2>
            <BadgePills badges={author.badges} size={22} />
          </div>

          {author.affiliation && (
            <p lang="bn" className="mt-1.5 flex items-center gap-2 text-sm text-text-muted">
              <IconAffiliation size={18} className="shrink-0 text-accent" />
              {[author.affiliation, author.major].filter(Boolean).join(' · ')}
            </p>
          )}

          {author.bio && (
            <p lang="bn" className="mt-3 text-sm text-text">
              {author.bio}
            </p>
          )}

          {author.currentlyResearching && (
            <p lang="bn" className="mt-3 flex items-start gap-2 text-sm text-text-muted">
              <IconResearching size={18} className="mt-0.5 shrink-0 text-accent" />
              <span>
                <span className="text-text">Researching: </span>
                {author.currentlyResearching}
              </span>
            </p>
          )}

          {author.interests?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {author.interests.map(tag => (
                <span data-no-translate
                  key={tag}
                  lang="bn"
                  className="rounded-full bg-surface-2 px-2.5 py-1 text-xs text-text-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {author.hasProfile && (
            <Link
              href={`/readers/${author.id}`}
              className="mt-4 inline-flex min-h-10 items-center gap-1 text-sm font-medium text-accent hover:underline"
            >
              View profile and all articles
              <IconNext size={14} />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
