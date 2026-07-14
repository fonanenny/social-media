'use client';

import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { getFeed, getSavedPosts } from '@/features/posts/postsApi';
import PostCard from '@/components/PostCard';
import type { RootState } from '@/app/store';

export default function Home() {
  const user = useSelector((state: RootState) => state.auth.user);

  const {
    data: posts,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['feed'],
    queryFn: getFeed,
    enabled: !!user, // cuma jalan kalau user sudah login
  });

  const { data: savedPosts, isLoading: savedLoading } = useQuery({
    queryKey: ['savedPosts'],
    queryFn: getSavedPosts,
    enabled: !!user,
  });

  const savedIds = new Set(savedPosts?.map((p) => p.id) ?? []);

  if (!user) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <p className='text-muted-foreground'>
          Silakan login untuk melihat feed.
        </p>
      </div>
    );
  }

  if (isLoading || savedLoading) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <p className='text-muted-foreground'>Memuat feed...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <p className='text-destructive'>Gagal memuat feed.</p>
      </div>
    );
  }

  return (
    <div className='mx-auto w-full max-w-xl px-4 py-6'>
      {posts && posts.length === 0 && (
        <p className='text-center text-muted-foreground'>
          Belum ada post. Mulai follow orang lain untuk mengisi feedmu!
        </p>
      )}
      {posts?.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          initialSaved={savedIds.has(post.id)}
        />
      ))}
    </div>
  );
}
