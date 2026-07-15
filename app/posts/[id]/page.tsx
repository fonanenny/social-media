'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useSelector } from 'react-redux';
import {
  getPostById,
  getComments,
  addComment,
  deleteComment,
  deletePost,
} from '@/features/posts/postsApi';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { RootState } from '@/app/store';

dayjs.extend(relativeTime);

export default function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const currentUser = useSelector((state: RootState) => state.auth.user);

  const [commentText, setCommentText] = useState('');

  const {
    data: post,
    isLoading: postLoading,
    isError: postError,
  } = useQuery({
    queryKey: ['post', id],
    queryFn: () => getPostById(id),
  });

  const { data: comments, isLoading: commentsLoading } = useQuery({
    queryKey: ['comments', id],
    queryFn: () => getComments(id),
  });

  const addCommentMutation = useMutation({
    mutationFn: () => addComment(Number(id), commentText),
    onSuccess: () => {
      setCommentText('');
      queryClient.invalidateQueries({ queryKey: ['comments', id] });
      queryClient.invalidateQueries({ queryKey: ['post', id] });
    },
  });

  const deleteCommentMutation = useMutation({
    mutationFn: (commentId: number) => deleteComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', id] });
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: () => deletePost(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      router.push('/');
    },
  });

  if (postLoading) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <p className='text-muted-foreground'>Memuat post...</p>
      </div>
    );
  }

  if (postError || !post) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <p className='text-destructive'>Post tidak ditemukan.</p>
      </div>
    );
  }

  return (
    <div className='mx-auto w-full max-w-4xl px-4 py-6'>
      <button
        onClick={() => router.back()}
        className='mb-4 text-sm text-muted-foreground hover:underline'
      >
        ← Kembali
      </button>

      <div className='flex flex-col gap-8 md:flex-row'>
        {/* Gambar - kolom kiri */}
        <div className='relative aspect-square w-full overflow-hidden rounded-lg md:w-1/2'>
          <Image
            src={post.imageUrl}
            alt={post.caption}
            fill
            className='object-cover'
          />
        </div>

        {/* Detail - kolom kanan */}
        <div className='flex flex-1 flex-col md:w-1/2'>
          {/* Header post */}
          <div className='mb-3 flex items-center justify-between'>
            <div className='flex items-center gap-3'>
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

            {currentUser?.id === post.author.id && (
              <button
                onClick={() => {
                  if (confirm('Yakin ingin menghapus post ini?')) {
                    deletePostMutation.mutate();
                  }
                }}
                disabled={deletePostMutation.isPending}
                className='text-xs text-destructive hover:underline'
              >
                {deletePostMutation.isPending ? 'Menghapus...' : 'Delete'}
              </button>
            )}
          </div>

          {/* Caption */}
          <p className='mb-6 text-sm text-foreground'>
            <span className='mr-2 font-semibold'>{post.author.name}</span>
            {post.caption}
          </p>

          {/* Comments */}
          <div className='flex-1 border-t border-border pt-4'>
            <h2 className='mb-4 font-semibold text-foreground'>
              Comments ({comments?.length ?? 0})
            </h2>

            {/* Form tambah komentar */}
            <div className='mb-6 flex gap-2'>
              <Input
                placeholder='Add a comment...'
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className='flex-1'
              />
              <Button
                disabled={
                  addCommentMutation.isPending || commentText.trim() === ''
                }
                onClick={() => addCommentMutation.mutate()}
              >
                Post
              </Button>
            </div>

            {commentsLoading && (
              <p className='text-sm text-muted-foreground'>
                Memuat komentar...
              </p>
            )}

            {comments && comments.length === 0 && (
              <p className='text-sm text-muted-foreground'>
                No comments yet. Start the conversation.
              </p>
            )}

            <div className='flex flex-col gap-4'>
              {comments?.map((comment) => (
                <div key={comment.id} className='flex items-start gap-3'>
                  <Avatar className='h-8 w-8'>
                    <AvatarImage src={comment.author.avatarUrl ?? undefined} />
                    <AvatarFallback>{comment.author.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className='flex-1'>
                    <p className='text-sm text-foreground'>
                      <span className='mr-2 font-semibold'>
                        {comment.author.name}
                      </span>
                      {comment.text}
                    </p>
                    <p className='text-xs text-muted-foreground'>
                      {dayjs(comment.createdAt).fromNow()}
                    </p>
                  </div>
                  {currentUser?.id === comment.author.id && (
                    <button
                      onClick={() => deleteCommentMutation.mutate(comment.id)}
                      className='text-xs text-destructive hover:underline'
                    >
                      Delete
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
