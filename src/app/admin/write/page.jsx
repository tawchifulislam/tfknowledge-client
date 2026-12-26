'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { createPost } from '@/lib/api';
import AdminGate from '@/components/admin/AdminGate';
import PostForm from '@/components/admin/PostForm';
import Container from '@/components/layout/Container';

export default function WritePage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async data => {
    setSubmitting(true);
    try {
      const post = await createPost(data);
      toast.success(data.status === 'published' ? 'Article published.' : 'Draft saved.');
      router.push(data.status === 'published' ? `/articles/${post.slug}` : '/admin/posts');
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminGate>
      <Container className="max-w-3xl py-6 sm:py-10">
        <h1 className="font-display text-3xl text-text sm:text-4xl">Write an article</h1>
        <div className="mt-6">
          <PostForm
            onSubmit={handleSubmit}
            submitting={submitting}
            publishLabel="Publish"
            autosaveDraft
          />
        </div>
      </Container>
    </AdminGate>
  );
}
