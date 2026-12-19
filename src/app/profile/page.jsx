'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession, signOut } from '@/lib/auth-client';
import { getMyProfile, getMyTopicRequests, getMyResearchList, getPendingResearch } from '@/lib/api';
import Container from '@/components/layout/Container';
import Skeleton from '@/components/shared/Skeleton';
import Avatar from '@/components/shared/Avatar';
import CompletionCard from '@/components/profile/CompletionCard';
import BadgeGrid from '@/components/profile/BadgeGrid';
import StatusChip from '@/components/research/StatusChip';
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

  return (
    <Container className="max-w-2xl py-8 sm:py-12">
      <div className="flex items-center gap-4">
        {photo ? (
          <img
            src={cdnImage(photo, { w: 240 })}
            alt=""
            referrerPolicy="no-referrer"
            className="depth-1 h-20 w-20 shrink-0 rounded-full object-cover ring-1 ring-border"
          />
        ) : (
          <Avatar name={name} size={80} />
        )}
        <div className="min-w-0">
          <h1 lang="bn" className="font-display text-3xl leading-tight text-text">{name}</h1>
          <p className="truncate text-sm text-text-muted">{session.user.email}</p>
        </div>
      </div>

      {profile && (
        <div className="mt-6 space-y-3 text-sm">
          {profile.bio && <p lang="bn" className="text-text">{profile.bio}</p>}
          {profile.affiliation && (
            <p lang="bn" className="flex items-center gap-2 text-text-muted">
              <IconAffiliation size={18} className="text-accent" />
              {profile.affiliation}
            </p>
          )}
          {profile.currentlyResearching && (
            <p lang="bn" className="flex items-start gap-2 text-text-muted">
              <IconResearching size={18} className="mt-0.5 shrink-0 text-accent" />
              <span>
                <span className="text-text">Currently researching: </span>
                {profile.currentlyResearching}
              </span>
            </p>
          )}
          {profile.interests?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {profile.interests.map(tag => (
                <span key={tag} lang="bn" className="rounded-full bg-gold-soft px-2.5 py-1 text-xs text-gold">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="mt-8">
        {data === null ? (
          <Skeleton className="h-28 w-full rounded-3xl" />
        ) : data ? (
          <CompletionCard completion={data.completion} canSubmitResearch={data.canSubmitResearch} />
        ) : null}
      </div>

      {profile?.fullName && (
        <Link
          href={`/readers/${session.user.id}`}
          className="mt-3 inline-flex min-h-10 items-center gap-1 text-sm text-accent hover:underline"
        >
          View my public page
          <IconNext size={14} />
        </Link>
      )}

      {isAdmin && (
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <Link href="/admin/write" className="depth-1 flex items-center gap-3 rounded-2xl border border-border bg-surface p-4 text-text transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]">
            <IconWrite size={24} className="text-accent" />
            Write a post
          </Link>
          <Link href="/admin/posts" className="depth-1 flex items-center gap-3 rounded-2xl border border-border bg-surface p-4 text-text transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]">
            <IconManage size={24} className="text-accent" />
            Manage posts
          </Link>
          <Link href="/admin/review" className="depth-1 relative flex items-center gap-3 rounded-2xl border border-border bg-surface p-4 text-text transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]">
            <IconSeal size={24} className="text-accent" />
            Review research
            {pendingReviews?.length > 0 && (
              <span className="absolute right-3 top-3 flex h-6 min-w-6 items-center justify-center rounded-full bg-gold px-1.5 text-xs font-medium text-white">
                {pendingReviews.length}
              </span>
            )}
          </Link>
        </div>
      )}

      <section className="mt-12">
        <h2 className="font-display text-2xl text-text">Your badges</h2>
        <p className="mt-1 text-sm text-text-muted">
          A read counts when you spend real time in an article and reach its end.
          {data?.stats && <> You have completed {data.stats.reads} so far.</>}
        </p>
        <div className="mt-5">
          {data === null ? (
            <Skeleton className="h-40 w-full rounded-3xl" />
          ) : data ? (
            <BadgeGrid badges={data.badges.all} />
          ) : null}
        </div>
      </section>

      <section className="mt-12">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-2xl text-text">Your research</h2>
          <Link href="/profile/research" className="inline-flex min-h-10 items-center gap-1 text-sm text-accent hover:underline">
            All
            <IconNext size={14} />
          </Link>
        </div>

        <div className="mt-4">
          {research === null ? (
            <Skeleton className="h-20 w-full rounded-2xl" />
          ) : research.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border p-6 text-center">
              <IconCollection size={40} className="mx-auto text-text-muted/60" />
              <p className="mt-2 text-sm text-text-muted">
                Write an article with sources and send it for review. If it is approved
                it is published under your name.
              </p>
              <Link href="/profile/research/new" className="btn btn-primary mt-4">
                Write research
              </Link>
            </div>
          ) : (
            <>
              <ul className="space-y-3">
                {research.slice(0, 3).map(item => (
                  <li key={item._id}>
                    <Link
                      href={`/profile/research/${item._id}`}
                      className="depth-1 flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4 transition-transform duration-200 active:scale-[0.99]"
                    >
                      <span lang={item.language} className="min-w-0 truncate font-medium text-text">
                        {item.title}
                      </span>
                      <StatusChip status={item.status} />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/profile/research/new" className="btn btn-ghost mt-4">
                Write research
              </Link>
            </>
          )}
        </div>
      </section>

      {!isAdmin && (
        <section className="mt-12">
          <h2 className="font-display text-2xl text-text">Your topic requests</h2>
          <div className="mt-4">
            {topics === null ? (
              <Skeleton className="h-20 w-full rounded-2xl" />
            ) : topics.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border py-8 text-center">
                <p className="text-sm text-text-muted">You have not requested a topic yet.</p>
                <Link href="/requests" className="mt-2 inline-block text-sm text-accent hover:underline">
                  Request a topic
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {topics.map(topic => (
                  <div key={topic._id} className="depth-1 rounded-2xl border border-border bg-surface p-4">
                    <div className="flex items-start justify-between gap-3">
                      <h3 lang="bn" className="break-words font-display text-lg text-text">{topic.title}</h3>
                      <span className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${STATUS_STYLES[topic.status]}`}>
                        {label(topic.status)}
                      </span>
                    </div>
                    <p lang="bn" className="mt-1 text-sm text-text-muted">{topic.reason}</p>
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

      <button onClick={() => signOut()} className="btn btn-ghost mt-12 w-full text-destructive sm:w-auto">
        <IconSignOut size={20} />
        Sign out
      </button>
    </Container>
  );
}
