'use client';

import { useQuery } from '@tanstack/react-query';
import { getMyLikes } from '@/features/posts/postsApi';
import PostCard from '@/components/PostCard';

export default function MyLikesPage() {
  const {
    data: posts,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['myLikes'],
    queryFn: getMyLikes,
  });

  if (isLoading) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <p className='text-muted-foreground'>Memuat post yang disukai...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <p className='text-destructive'>Gagal memuat data.</p>
      </div>
    );
  }

  return (
    <div className='mx-auto w-full max-w-xl px-4 py-6'>
      <h1 className='mb-6 text-xl font-bold text-foreground'>My Likes</h1>

      {posts && posts.length === 0 && (
        <p className='text-center text-muted-foreground'>
          Belum ada post yang kamu sukai.
        </p>
      )}

      {posts?.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
