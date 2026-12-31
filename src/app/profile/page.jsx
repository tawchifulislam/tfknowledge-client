'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession, signOut } from '@/lib/auth-client';
import { getMyProfile, getMyTopicRequests, getMyResearchList, getPendingResearch } from '@/lib/api';
import Container from '@/components/layout/Container';
import Skeleton from '@/components/shared/Skeleton';
import Avatar from '@/components/shared/Avatar';
import CompletionCard from '@/components/profile/CompletionCard';
import BadgeStrip from '@/components/profile/BadgeStrip';
import { BadgePills } from '@/components/profile/BadgeMedal';
import StatusChip from '@/components/research/StatusChip';
import DraftList from '@/components/research/DraftList';
import { STATUS_OPTIONS, STATUS_STYLES } from '@/components/requests/TopicRequestCard';
import { cdnImage } from '@/lib/images';
import {
  IconWrite,
  IconManage,
  IconSignOut,
  IconAffiliation,
  IconResearching,
  IconCollection,
  IconNext,
  IconSeal,
} from '@/components/shared/icons';

export default function ProfilePage() {
  const { data: session, isPending } = useSession();
  const [data, setData] = useState(null);
  const [research, setResearch] = useState(null);
  const [topics, setTopics] = useState(null);
  const [pendingReviews, setPendingReviews] = useState(null);

  const signedIn = !!session;
  const isAdmin = session?.user?.role === 'admin';

  useEffect(() => {
    if (!signedIn) return;
    let cancelled = false;
    const done = setter => value => {
      if (!cancelled) setter(value);
    };
    getMyProfile().then(done(setData)).catch(done(() => setData(false)));
    getMyResearchList().then(done(setResearch)).catch(done(() => setResearch([])));
    if (isAdmin) {
      getPendingResearch().then(done(setPendingReviews)).catch(done(() => setPendingReviews([])));
    } else {
      getMyTopicRequests().then(done(setTopics)).catch(done(() => setTopics([])));
    }
    return () => {
      cancelled = true;
    };
  }, [signedIn, isAdmin]);

  if (isPending) {
    return (
      <Container className="max-w-2xl py-12">
        <Skeleton className="h-24 w-full" />
      </Container>
    );
  }

  if (!session) {
    return (
      <Container className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
        <p className="text-text-muted">Sign in to see your profile.</p>
        <Link href="/sign-in?next=/profile" className="btn btn-primary">
          Sign in
        </Link>
      </Container>
    );
  }

  const profile = data?.profile;
  const name = profile?.fullName || session.user.name;
  const photo = profile?.photo || session.user.image;
  const label = status => STATUS_OPTIONS.find(o => o.value === status)?.label;
  const complete = data && data.completion.percent === 100;

  // unfinished work is shown in "Your drafts", not a second time below
  const sent = (research || []).filter(item => !['draft', 'changes_requested'].includes(item.status));

  return (
    <Container className="max-w-2xl py-6 sm:py-10">
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex items-start gap-4">
        {photo ? (
          <img
            src={cdnImage(photo, { w: 240 })}
            alt=""
            referrerPolicy="no-referrer"
            className="h-20 w-20 shrink-0 rounded-full object-cover ring-1 ring-border"
          />
        ) : (
          <Avatar name={name} size={80} />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 lang="bn" className="font-display text-2xl leading-tight text-text sm:text-3xl">{name}</h1>
            {data && <BadgePills badges={data.badges.earned} />}
          </div>
          <p className="mt-1 break-all text-sm text-text-muted">{session.user.email}</p>
        </div>
      </div>

      {profile && (
        <div className="mt-4 space-y-3 text-sm sm:pl-24">
          {profile.bio && <p lang="bn" className="text-text">{profile.bio}</p>}
          {profile.affiliation && (
            <p lang="bn" className="flex items-center gap-2 text-text-muted">
              <IconAffiliation size={18} className="text-accent" />
              {[profile.affiliation, profile.major].filter(Boolean).join(' · ')}
            </p>
          )}
          {profile.currentlyResearching && (
            <p lang="bn" className="flex items-start gap-2 text-text-muted">
              <IconResearching size={18} className="mt-0.5 shrink-0 text-accent" />
              <span>
                <span className="text-text">Researching: </span>
                {profile.currentlyResearching}
              </span>
            </p>
          )}
          {profile.interests?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {profile.interests.map(tag => (
                <span data-no-translate key={tag} lang="bn" className="rounded-full bg-surface-2 px-2.5 py-1 text-xs text-text-muted">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="mt-5 border-t border-border pt-4 flex flex-wrap items-center gap-2">
        <Link href="/profile/edit" className="btn btn-ghost btn-sm">
          Edit profile
        </Link>
        {profile?.fullName && (
          <Link
            href={`/readers/${session.user.id}`}
            className="inline-flex min-h-10 items-center gap-1 px-2 text-sm text-accent hover:underline"
          >
            My public page
            <IconNext size={14} />
          </Link>
        )}
      </div>
      </div>

      <DraftList items={research} />

      {data === null ? (
        <Skeleton className="mt-8 h-28 w-full rounded-3xl" />
      ) : data && !complete ? (
        <div className="mt-4">
          <CompletionCard completion={data.completion} canSubmitResearch={data.canSubmitResearch} />
        </div>
      ) : null}

      {isAdmin && (
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <Link href="/admin/write" className="flex items-center gap-3 rounded-2xl bg-surface-2 p-4 text-text transition-colors hover:bg-accent-soft">
            <IconWrite size={22} className="text-accent" />
            Write an article
          </Link>
          <Link href="/admin/posts" className="flex items-center gap-3 rounded-2xl bg-surface-2 p-4 text-text transition-colors hover:bg-accent-soft">
            <IconManage size={22} className="text-accent" />
            Manage articles
          </Link>
          <Link href="/admin/review" className="relative flex items-center gap-3 rounded-2xl bg-surface-2 p-4 text-text transition-colors hover:bg-accent-soft">
            <IconSeal size={22} className="text-accent" />
            Review submissions
            {pendingReviews?.length > 0 && (
              <span className="absolute right-3 top-1/2 flex h-6 min-w-6 -translate-y-1/2 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-medium text-accent-ink">
                {pendingReviews.length}
              </span>
            )}
          </Link>
        </div>
      )}

      <section className="mt-4 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <h2 className="font-display text-2xl text-text">Badges</h2>
        <p className="mt-1 text-sm text-text-muted">
          Earned automatically. A read counts when you spend real time in an article
          and reach its end.
          {data?.stats && <> You have completed {data.stats.reads} so far.</>}
        </p>
        <div className="mt-6">
          {data === null ? (
            <Skeleton className="h-32 w-full rounded-3xl" />
          ) : data ? (
            <BadgeStrip badges={data.badges.all} nextReader={data.badges.nextReader} />
          ) : null}
        </div>
      </section>

      <section className="mt-4 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-2xl text-text">Your articles</h2>
          <Link href="/profile/research" className="inline-flex min-h-10 items-center gap-1 text-sm text-accent hover:underline">
            All
            <IconNext size={14} />
          </Link>
        </div>

        <div className="mt-4">
          {research === null ? (
            <Skeleton className="h-20 w-full rounded-2xl" />
          ) : sent.length === 0 ? (
            <div className="rounded-xl bg-surface-2 p-6 text-center">
              <IconCollection size={36} className="mx-auto text-accent" />
              <p className="mt-2 text-sm text-text-muted">
                Write an article and send it for review. If it is approved it is
                published under your name.
              </p>
              <Link href="/profile/research/new" className="btn btn-primary mt-4">
                Write an article
              </Link>
            </div>
          ) : (
            <>
              <ul className="space-y-2">
                {sent.slice(0, 3).map(item => (
                  <li key={item._id}>
                    <Link
                      href={`/profile/research/${item._id}`}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4 transition-transform duration-200 active:scale-[0.99]"
                    >
                      <span lang={item.language} className="min-w-0 truncate font-medium text-text">
                        {item.title}
                      </span>
                      <StatusChip status={item.status} />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/profile/research/new" className="btn btn-ghost btn-sm mt-4">
                Write an article
              </Link>
            </>
          )}
        </div>
      </section>

      {!isAdmin && (
        <section className="mt-4 rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <h2 className="font-display text-2xl text-text">Your topic requests</h2>
          <div className="mt-4">
            {topics === null ? (
              <Skeleton className="h-20 w-full rounded-2xl" />
            ) : topics.length === 0 ? (
              <p className="text-sm text-text-muted">
                Nothing yet.{' '}
                <Link href="/requests" className="text-accent hover:underline">
                  Request a topic
                </Link>
              </p>
            ) : (
              <div className="space-y-2">
                {topics.map(topic => (
                  <div key={topic._id} className="rounded-2xl border border-border bg-surface p-4">
                    <div className="flex items-start justify-between gap-3">
                      <h3 data-no-translate lang="bn" className="break-words font-display text-lg text-text">{topic.title}</h3>
                      <span className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${STATUS_STYLES[topic.status]}`}>
                        {label(topic.status)}
                      </span>
                    </div>
                    <p data-no-translate lang="bn" className="mt-1 text-sm text-text-muted">{topic.reason}</p>
                    <p className="mt-2 text-xs text-text-muted">
                      {topic.voteScore} {topic.voteScore === 1 ? 'vote' : 'votes'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      <button onClick={() => signOut()} className="mt-12 inline-flex min-h-11 items-center gap-2 text-sm text-text-muted transition-colors hover:text-destructive">
        <IconSignOut size={20} />
        Sign out
      </button>
    </Container>
  );
}
