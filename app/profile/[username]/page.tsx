'use client';

import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import {
  getUserByUsername,
  getUserPosts,
  followUser,
  unfollowUser,
} from '@/features/profile/profileApi';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';

export default function PublicProfilePage() {
  const { username } = useParams<{ username: string }>();
  const queryClient = useQueryClient();

  const {
    data: profile,
    isLoading: profileLoading,
    isError: profileError,
  } = useQuery({
    queryKey: ['publicProfile', username],
    queryFn: () => getUserByUsername(username),
  });

  const { data: posts, isLoading: postsLoading } = useQuery({
    queryKey: ['userPosts', username],
    queryFn: () => getUserPosts(username),
  });

  const followMutation = useMutation({
    mutationFn: () =>
      profile?.isFollowing ? unfollowUser(username) : followUser(username),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['publicProfile', username] });
    },
  });

  if (profileLoading) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <p className='text-muted-foreground'>Memuat profil...</p>
      </div>
    );
  }

  if (profileError || !profile) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <p className='text-destructive'>Profil tidak ditemukan.</p>
      </div>
    );
  }

  return (
    <div className='mx-auto w-full max-w-2xl px-4 py-6'>
      <div className='mb-6 flex items-center justify-between'>
        <div className='flex items-center gap-4'>
          <Avatar className='h-16 w-16'>
            <AvatarImage src={profile.avatarUrl ?? undefined} />
            <AvatarFallback>{profile.name[0]}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className='text-xl font-bold text-foreground'>
              {profile.name}
            </h1>
            <p className='text-sm text-muted-foreground'>@{profile.username}</p>
          </div>
        </div>

        {!profile.isMe && (
          <Button
            variant={profile.isFollowing ? 'outline' : 'default'}
            onClick={() => followMutation.mutate()}
            disabled={followMutation.isPending}
          >
            {followMutation.isPending
              ? '...'
              : profile.isFollowing
                ? 'Following'
                : 'Follow'}
          </Button>
        )}
      </div>

      {profile.bio && (
        <p className='mb-4 text-sm text-foreground'>{profile.bio}</p>
      )}

      <div className='mb-6 flex gap-8 border-y border-border py-4'>
        <div className='text-center'>
          <p className='font-bold text-foreground'>{profile.counts.post}</p>
          <p className='text-xs text-muted-foreground'>Post</p>
        </div>
        <div className='text-center'>
          <p className='font-bold text-foreground'>
            {profile.counts.followers}
          </p>
          <p className='text-xs text-muted-foreground'>Followers</p>
        </div>
        <div className='text-center'>
          <p className='font-bold text-foreground'>
            {profile.counts.following}
          </p>
          <p className='text-xs text-muted-foreground'>Following</p>
        </div>
        <div className='text-center'>
          <p className='font-bold text-foreground'>{profile.counts.likes}</p>
          <p className='text-xs text-muted-foreground'>Likes</p>
        </div>
      </div>

      {/* Gallery */}
      {postsLoading && (
        <p className='text-sm text-muted-foreground'>Memuat post...</p>
      )}

      {posts && posts.length === 0 && (
        <p className='text-sm text-muted-foreground'>Belum ada post.</p>
      )}

      <div className='grid grid-cols-3 gap-1'>
        {posts?.map((post: any) => (
          <Link
            href={`/posts/${post.id}`}
            key={post.id}
            className='relative aspect-square overflow-hidden'
          >
            <img
              src={post.imageUrl}
              alt={post.caption}
              className='h-full w-full object-cover'
            />
          </Link>
        ))}
      </div>
    </div>
  );
}
