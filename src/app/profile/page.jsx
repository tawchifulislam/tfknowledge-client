'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession, signOut } from '@/lib/auth-client';
import { getMyTopicRequests } from '@/lib/api';
import Container from '@/components/layout/Container';
import Skeleton from '@/components/shared/Skeleton';
import { STATUS_OPTIONS, STATUS_STYLES } from '@/components/requests/TopicRequestCard';
import { IconUser, IconWrite, IconManage, IconSignOut } from '@/components/shared/icons';

export default function ProfilePage() {
  const { data: session, isPending } = useSession();
  const [topics, setTopics] = useState(null);

  const isAdmin = session?.user?.role === 'admin';
  const signedIn = !!session;

  useEffect(() => {
    if (!signedIn || isAdmin) return;
    let cancelled = false;
    getMyTopicRequests()
      .then(data => {
        if (!cancelled) setTopics(data);
      })
      .catch(() => {
        if (!cancelled) setTopics([]);
      });
    return () => {
      cancelled = true;
    };
  }, [signedIn, isAdmin]);

  if (isPending) {
    return (
      <Container className="max-w-2xl py-12">
        <Skeleton className="h-16 w-64" />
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

  const label = status => STATUS_OPTIONS.find(o => o.value === status)?.label;

  return (
    <Container className="max-w-2xl py-8 sm:py-12">
      <div className="flex items-center gap-4">
        {session.user.image ? (
          <img
            src={session.user.image}
            alt=""
            referrerPolicy="no-referrer"
            className="depth-1 h-16 w-16 shrink-0 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xl font-medium text-text-muted">
            {session.user.name?.charAt(0).toUpperCase() || <IconUser size={28} />}
          </div>
        )}
        <div className="min-w-0">
          <h1 className="truncate font-display text-3xl text-text">{session.user.name}</h1>
          <p className="truncate text-sm text-text-muted">{session.user.email}</p>
        </div>
      </div>

      {isAdmin && (
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Link href="/admin/write" className="depth-1 flex items-center gap-3 rounded-2xl border border-border bg-surface p-4 text-text transition-transform duration-200 active:scale-[0.98] hover:-translate-y-0.5">
            <IconWrite size={24} className="text-accent" />
            Write a post
          </Link>
          <Link href="/admin/posts" className="depth-1 flex items-center gap-3 rounded-2xl border border-border bg-surface p-4 text-text transition-transform duration-200 active:scale-[0.98] hover:-translate-y-0.5">
            <IconManage size={24} className="text-accent" />
            Manage posts
          </Link>
        </div>
      )}

      {!isAdmin && (
        <div className="mt-10">
          <h2 className="font-display text-2xl text-text">Your topic requests</h2>

          <div className="mt-4">
            {topics === null ? (
              <div className="space-y-3">
                {[1, 2].map(i => (
                  <div key={i} className="rounded-2xl border border-border bg-surface p-4">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="mt-3 h-3 w-2/3" />
                  </div>
                ))}
              </div>
            ) : topics.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border py-10 text-center">
                <p className="text-text-muted">You have not requested a topic yet.</p>
                <Link href="/requests" className="mt-2 inline-block text-sm text-accent hover:underline">
                  Request a topic
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {topics.map(topic => (
                  <div key={topic._id} className="depth-1 rounded-2xl border border-border bg-surface p-4">
                    <div className="flex items-start justify-between gap-3">
                      <h3 lang="bn" className="break-words font-display text-lg text-text">
                        {topic.title}
                      </h3>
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
        </div>
      )}

      <button onClick={() => signOut()} className="btn btn-ghost mt-10 w-full text-destructive sm:w-auto">
        <IconSignOut size={20} />
        Sign out
      </button>
    </Container>
  );
}
