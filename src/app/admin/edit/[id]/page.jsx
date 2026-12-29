'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { toast } from 'sonner';
import { useSession } from '@/lib/auth-client';
import { getPostById, updatePost } from '@/lib/api';
import AdminGate from '@/components/admin/AdminGate';
import PostForm from '@/components/admin/PostForm';
import Container from '@/components/layout/Container';
import Skeleton from '@/components/shared/Skeleton';

export default function EditPostPage() {
  return (
    <AdminGate>
      <EditPost />
    </AdminGate>
  );
}

function EditPost() {
  const router = useRouter();
  const params = useParams();
  const { data: session } = useSession();
  const [post, setPost] = useState(null);
  const [error, setError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    getPostById(params.id)
      .then(data => {
        if (!cancelled) setPost(data);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [session, params.id]);

  const handleSubmit = async data => {
    setSubmitting(true);
    try {
      const updated = await updatePost(params.id, data);
      toast.success('Article updated.');
      router.push(updated.status === 'published' ? `/articles/${updated.slug}` : '/admin/posts');
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="max-w-3xl py-6 sm:py-10">
      <h1 className="font-display text-3xl text-text sm:text-4xl">Edit article</h1>
      <div className="mt-6">
        {error ? (
          <p className="text-text-muted">This article could not be loaded.</p>
        ) : !post ? (
          <div className="space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : (
          <PostForm
            initial={{
              title: post.title,
              excerpt: post.excerpt,
              tags: (post.tags || []).join(', '),
              sources: post.research?.sources || [],
              content: post.content,
              coverImage: post.coverImage,
              language: post.language || 'bn',
            }}
            onSubmit={handleSubmit}
            submitting={submitting}
            publishLabel="Update and publish"
          />
        )}
      </div>
    </Container>
  );
}
