import Link from 'next/link';
import Avatar from '@/components/shared/Avatar';
import EditorMark from '@/components/shared/EditorMark';
import { BadgePills } from '@/components/profile/BadgeMedal';
import { cdnImage } from '@/lib/images';
import { EDITOR_LABEL } from '@/lib/site';

// Who wrote it, in one place. Reader articles link to the reader's page and
// show their badges; the owner's articles show the site mark and "Editor".
export default function AuthorByline({ author, editor = false, subline = '' }) {
  if (!editor && !author?.fullName) return null;

  const identity = (
    <>
      {editor ? (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-2">
          <EditorMark size={28} />
        </span>
      ) : author.photo ? (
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
        <span lang="bn" className="block text-sm font-medium text-text">
          {editor ? EDITOR_LABEL : author.fullName}
        </span>
        {subline && (
          <span lang="bn" className="block break-words text-xs leading-relaxed text-text-muted">
            {subline}
          </span>
        )}
      </span>
    </>
  );

  return (
    <div className="flex min-w-0 max-w-full flex-wrap items-center gap-x-4 gap-y-2">
      {!editor && author.hasProfile ? (
        <Link href={`/readers/${author.id}`} className="flex min-w-0 max-w-full items-center gap-3">
          {identity}
        </Link>
      ) : (
        <div className="flex min-w-0 max-w-full items-center gap-3">{identity}</div>
      )}
      {!editor && <BadgePills badges={author.badges} size={22} />}
    </div>
  );
}
