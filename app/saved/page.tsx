'use client';

import { useQuery } from '@tanstack/react-query';
import { getSavedPosts } from '@/features/posts/postsApi';
import PostCard from '@/components/PostCard';

export default function SavedPage() {
  const {
    data: posts,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['savedPosts'],
    queryFn: getSavedPosts,
  });

  if (isLoading) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <p className='text-muted-foreground'>Memuat post tersimpan...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <p className='text-destructive'>Gagal memuat post tersimpan.</p>
      </div>
    );
  }

  return (
    <div className='mx-auto w-full max-w-xl px-4 py-6'>
      <h1 className='mb-6 text-xl font-bold text-foreground'>Saved</h1>

      {posts && posts.length === 0 && (
        <p className='text-center text-muted-foreground'>
          Belum ada post yang disimpan.
        </p>
      )}

      {posts?.map((post) => (
        <PostCard key={post.id} post={post} initialSaved={true} />
      ))}
    </div>
  );
}
