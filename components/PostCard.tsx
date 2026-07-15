'use client';

import Image from 'next/image';
import Link from 'next/link';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import {
  likePost,
  unlikePost,
  savePost,
  unsavePost,
  getPostLikes,
  type Post,
} from '@/features/posts/postsApi';
import { useQuery } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useMutation } from '@tanstack/react-query';
import { useQueryClient } from '@tanstack/react-query';
import { useState, useRef } from 'react';

dayjs.extend(relativeTime);

export default function PostCard({
  post,
  initialSaved = false,
}: {
  post: Post;
  initialSaved?: boolean;
}) {
  const [liked, setLiked] = useState(post.likedByMe);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [saved, setSaved] = useState(initialSaved);
  const savedRef = useRef(initialSaved);
  const [likesModalOpen, setLikesModalOpen] = useState(false);

  const { data: likedByUsers, isLoading: likesLoading } = useQuery({
    queryKey: ['postLikes', post.id],
    queryFn: () => getPostLikes(post.id),
    enabled: likesModalOpen,
  });
  const queryClient = useQueryClient();

  const likedRef = useRef(post.likedByMe);

  const likeMutation = useMutation({
    mutationFn: (wasLiked: boolean) =>
      wasLiked ? unlikePost(post.id) : likePost(post.id),
    onError: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });

  const isProcessingRef = useRef(false);

  const handleLike = () => {
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;

    const wasLiked = likedRef.current;
    likedRef.current = !wasLiked;
    setLiked(!wasLiked);
    setLikeCount((prev) => (wasLiked ? prev - 1 : prev + 1));

    likeMutation.mutate(wasLiked, {
      onError: () => {
        // rollback manual HANYA di sini, tanpa invalidateQueries yang bikin dobel
        likedRef.current = wasLiked;
        setLiked(wasLiked);
        setLikeCount((prev) => (wasLiked ? prev + 1 : prev - 1));
      },
      onSettled: () => {
        isProcessingRef.current = false;
      },
    });
  };

  const saveMutation = useMutation({
    mutationFn: (wasSaved: boolean) =>
      wasSaved ? unsavePost(post.id) : savePost(post.id),
    onError: () => {
      setSaved((prev) => !prev);
      savedRef.current = !savedRef.current;
    },
  });

  const saveProcessingRef = useRef(false);

  const handleSave = () => {
    if (saveProcessingRef.current) return;
    saveProcessingRef.current = true;

    const currentlySaved = savedRef.current;
    savedRef.current = !currentlySaved;
    setSaved(!currentlySaved);

    saveMutation.mutate(currentlySaved, {
      onSettled: () => {
        saveProcessingRef.current = false;
      },
    });
  };

  return (
    <div className='border-b border-border py-4'>
      {/* Header: avatar + nama + waktu */}
      <div className='mb-3 flex items-center gap-3'>
        <Link href={`/profile/${post.author.username}`}>
          <Avatar>
            <AvatarImage src={post.author.avatarUrl ?? undefined} />
            <AvatarFallback>{post.author.name[0]}</AvatarFallback>
          </Avatar>
        </Link>
        <div>
          <Link
            href={`/profile/${post.author.username}`}
            className='font-semibold text-foreground hover:underline'
          >
            {post.author.name}
          </Link>
          <p className='text-xs text-muted-foreground'>
            {dayjs(post.createdAt).fromNow()}
          </p>
        </div>
      </div>

      {/* Gambar post */}
      <Link href={`/posts/${post.id}`}>
        <div className='relative mb-3 aspect-square w-full overflow-hidden rounded-lg'>
          <Image
            src={post.imageUrl}
            alt={post.caption}
            fill
            className='object-cover'
          />
        </div>
      </Link>

      {/* Actions: like, comment, repost, save */}
      <div className='mb-2 flex items-center justify-between'>
        <div className='flex items-center gap-4'>
          <div className='flex items-center gap-1'>
            <button onClick={handleLike}>
              <img
                src='/icon-heart.png'
                alt='Like'
                className={`h-5 w-5 ${liked ? 'opacity-100' : 'opacity-60'}`}
                style={
                  liked
                    ? {
                        filter:
                          'invert(21%) sepia(94%) saturate(3000%) hue-rotate(357deg) brightness(95%) contrast(110%)',
                      }
                    : {}
                }
              />
            </button>
            <button
              onClick={() => setLikesModalOpen(true)}
              className='text-sm text-foreground hover:underline'
            >
              {likeCount}
            </button>
          </div>

          <Link href={`/posts/${post.id}`} className='flex items-center gap-1'>
            <img
              src='/icon-comment.png'
              alt='Comment'
              className='h-5 w-5 opacity-80'
            />
            <span className='text-sm text-foreground'>{post.commentCount}</span>
          </Link>

          <button className='flex items-center gap-1'>
            <img
              src='/icon-repost.png'
              alt='Repost'
              className='h-5 w-5 opacity-80'
            />
          </button>
        </div>

        <button onClick={handleSave}>
          <img
            src='/icon-bookmark.png'
            alt='Save'
            className={`h-5 w-5 ${saved ? 'opacity-100' : 'opacity-60'}`}
          />
        </button>
      </div>

      {/* Caption */}
      <p className='text-sm text-foreground'>
        <Link
          href={`/profile/${post.author.username}`}
          className='mr-2 font-semibold hover:underline'
        >
          {post.author.name}
        </Link>
        {post.caption}
      </p>

      {/* Modal Liked By */}
      <Dialog open={likesModalOpen} onOpenChange={setLikesModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Likes</DialogTitle>
          </DialogHeader>

          <div className='flex flex-col gap-3'>
            {likesLoading && (
              <p className='text-sm text-muted-foreground'>Memuat...</p>
            )}

            {likedByUsers && likedByUsers.length === 0 && (
              <p className='text-sm text-muted-foreground'>
                Belum ada yang like post ini.
              </p>
            )}

            {likedByUsers?.map((u) => (
              <Link
                key={u.id}
                href={`/profile/${u.username}`}
                onClick={() => setLikesModalOpen(false)}
                className='flex items-center gap-3'
              >
                <Avatar className='h-10 w-10'>
                  <AvatarImage src={u.avatarUrl ?? undefined} />
                  <AvatarFallback>{u.name[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className='text-sm font-medium text-foreground'>
                    {u.name}
                  </p>
                  <p className='text-xs text-muted-foreground'>@{u.username}</p>
                </div>
              </Link>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
