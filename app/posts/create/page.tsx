'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createPost } from '@/features/posts/postsApi';
import { Button } from '@/components/ui/button';

export default function CreatePostPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [error, setError] = useState('');

  const createMutation = useMutation({
    mutationFn: () => createPost(file!, caption),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      router.push('/');
    },
    onError: () => {
      setError('Gagal membuat post. Coba lagi.');
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setPreviewUrl(URL.createObjectURL(selected));
    }
  };

  const handleSubmit = () => {
    setError('');
    if (!file) {
      setError('Pilih foto terlebih dahulu.');
      return;
    }
    createMutation.mutate();
  };

  return (
    <div className='mx-auto w-full max-w-2xl px-4 py-6'>
      <button
        onClick={() => router.back()}
        className='mb-4 text-sm text-muted-foreground hover:underline'
      >
        ← Add Post
      </button>

      <div className='rounded-xl border border-border bg-card p-6'>
        <div className='mb-4'>
          <p className='mb-2 text-sm font-medium text-foreground'>Photo</p>

          {previewUrl ? (
            <div className='relative'>
              <img
                src={previewUrl}
                alt='Preview'
                className='w-full rounded-lg object-cover'
              />
              <button
                onClick={() => {
                  setFile(null);
                  setPreviewUrl(null);
                }}
                className='absolute right-2 top-2 rounded-full bg-black/60 px-3 py-1 text-xs text-white'
              >
                Change Image
              </button>
            </div>
          ) : (
            <label className='flex h-64 w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border text-center'>
              <div className='flex h-12 w-12 items-center justify-center rounded-full bg-secondary'>
                <span className='text-lg text-foreground'>↑</span>
              </div>
              <span className='text-sm text-primary'>
                Click to upload or drag and drop
              </span>
              <span className='text-xs text-muted-foreground'>
                PNG or JPG (max. 5mb)
              </span>
              <input
                type='file'
                accept='image/png, image/jpeg, image/webp'
                onChange={handleFileChange}
                className='hidden'
              />
            </label>
          )}
        </div>

        <div className='mb-4'>
          <p className='mb-2 text-sm font-medium text-foreground'>Caption</p>
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder='Create your caption'
            rows={4}
            className='w-full rounded-lg border border-border bg-transparent p-3 text-sm text-foreground'
          />
        </div>

        {error && <p className='mb-4 text-sm text-destructive'>{error}</p>}

        <Button
          onClick={handleSubmit}
          disabled={createMutation.isPending}
          className='w-full rounded-full bg-primary'
        >
          {createMutation.isPending ? 'Sharing...' : 'Share'}
        </Button>
      </div>
    </div>
  );
}
