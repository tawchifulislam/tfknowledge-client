import { notFound } from 'next/navigation';
import Container from '@/components/layout/Container';
import PostCard from '@/components/posts/PostCard';
import BadgeGrid from '@/components/profile/BadgeGrid';
import Avatar from '@/components/shared/Avatar';
import { getReaderProfile } from '@/lib/api';
import { cdnImage } from '@/lib/images';
import {
  IconAffiliation,
  IconResearching,
  IconCollection,
} from '@/components/shared/icons';

export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    const data = await getReaderProfile(id);
    if (!data) return { title: 'Reader not found' };
    return {
      title: data.profile.fullName,
      description: data.profile.bio || `Research by ${data.profile.fullName}`,
    };
  } catch {
    return { title: 'Reader' };
  }
}

export default async function ReaderPage({ params }) {
  const { id } = await params;
  const data = await getReaderProfile(id);

  if (!data) notFound();

  const { profile, badges, articles } = data;

  return (
    <Container className="max-w-4xl py-8 sm:py-12">
      <header className="depth-2 rounded-3xl border border-border bg-surface p-6 sm:p-8">
        <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-start sm:text-left">
          {profile.photo ? (
            <img
              src={cdnImage(profile.photo, { w: 320 })}
              alt=""
              referrerPolicy="no-referrer"
              className="depth-1 h-28 w-28 shrink-0 rounded-full object-cover ring-1 ring-border"
            />
          ) : (
            <Avatar name={profile.fullName} size={112} />
          )}

          <div className="min-w-0 flex-1">
            <h1 lang="bn" className="font-display text-4xl leading-tight text-text">
              {profile.fullName}
            </h1>

            {profile.affiliation && (
              <p lang="bn" className="mt-2 flex items-center justify-center gap-2 text-sm text-text-muted sm:justify-start">
                <IconAffiliation size={18} className="text-accent" />
                {profile.affiliation}
              </p>
            )}

            {profile.bio && (
              <p lang="bn" className="mt-4 text-text">{profile.bio}</p>
            )}

            {profile.interests?.length > 0 && (
              <div className="mt-4 flex flex-wrap justify-center gap-1.5 sm:justify-start">
                {profile.interests.map(tag => (
                  <span key={tag} lang="bn" className="rounded-full bg-gold-soft px-3 py-1 text-xs text-gold">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {profile.currentlyResearching && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl bg-surface-2 p-4 text-left">
            <IconResearching size={24} className="mt-0.5 shrink-0 text-accent" />
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-text-muted">
                Currently researching
              </p>
              <p lang="bn" className="mt-1 text-text">{profile.currentlyResearching}</p>
            </div>
          </div>
        )}
      </header>

      {badges.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 font-display text-2xl text-text">Badges</h2>
          <BadgeGrid badges={badges} onlyEarned />
        </section>
      )}

      <section className="mt-12">
        <h2 className="mb-5 font-display text-2xl text-text">
          Published research
          <span className="ml-2 font-sans text-base text-text-muted">{articles.length}</span>
        </h2>

        {articles.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border py-12 text-center">
            <IconCollection size={44} className="mx-auto text-text-muted/60" />
            <p className="mt-3 text-text-muted">No published research yet.</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {articles.map((post, index) => (
              <PostCard key={post.slug} post={post} index={index} hideAuthor />
            ))}
          </div>
        )}
      </section>
    </Container>
  );
}
