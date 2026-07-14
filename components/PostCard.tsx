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
  type Post,
} from '@/features/posts/postsApi';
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
  const queryClient = useQueryClient();

  const likeMutation = useMutation({
    mutationFn: () => (liked ? unlikePost(post.id) : likePost(post.id)),
    onError: () => {
      setLiked((prev) => !prev);
      setLikeCount((prev) => (liked ? prev + 1 : prev - 1));
      // paksa ambil ulang data terbaru dari server, biar sinkron
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });

  const isProcessingRef = useRef(false);

  const handleLike = () => {
    console.log('handleLike dipanggil untuk post', post.id);
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;

    setLiked((prev) => !prev);
    setLikeCount((prev) => (liked ? prev - 1 : prev + 1));

    likeMutation.mutate(undefined, {
      onSettled: () => {
        isProcessingRef.current = false; // buka kunci setelah request selesai (sukses/gagal)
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
          <button onClick={handleLike} className='flex items-center gap-1'>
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
            <span className='text-sm text-foreground'>{likeCount}</span>
          </button>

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
    </div>
  );
}
