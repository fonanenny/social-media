'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getMe, updateMe } from '@/features/profile/profileApi';
import { setCredentials } from '@/features/auth/authSlice';
import { useDispatch, useSelector } from 'react-redux';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { RootState } from '@/app/store';

export default function MyProfilePage() {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const token = useSelector((state: RootState) => state.auth.token);

  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  const { data, isLoading, isError } = useQuery({
    queryKey: ['me'],
    queryFn: getMe,
  });

  const updateMutation = useMutation({
    mutationFn: () =>
      updateMe({
        name,
        username,
        phone,
        bio,
        ...(avatarUrl ? { avatarUrl } : {}),
      }),
    onSuccess: (updatedProfile) => {
      queryClient.invalidateQueries({ queryKey: ['me'] });
      if (token) {
        dispatch(
          setCredentials({
            user: {
              ...updatedProfile,
              phone: updatedProfile.phone ?? undefined,
            },
            token,
          })
        );
      }
      setOpen(false);
    },
  });

  const openEditModal = () => {
    if (!data) return;
    setName(data.profile.name);
    setUsername(data.profile.username);
    setPhone(data.profile.phone ?? '');
    setBio(data.profile.bio ?? '');
    setAvatarUrl(data.profile.avatarUrl ?? '');
    setOpen(true);
  };

  if (isLoading) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <p className='text-muted-foreground'>Memuat profil...</p>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <p className='text-destructive'>Gagal memuat profil.</p>
      </div>
    );
  }

  const { profile, stats } = data;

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

        <Button variant='outline' onClick={openEditModal}>
          Edit Profile
        </Button>
      </div>

      {profile.bio && (
        <p className='mb-4 text-sm text-foreground'>{profile.bio}</p>
      )}

      <div className='mb-6 flex gap-8 border-y border-border py-4'>
        <div className='text-center'>
          <p className='font-bold text-foreground'>{stats.posts}</p>
          <p className='text-xs text-muted-foreground'>Post</p>
        </div>
        <div className='text-center'>
          <p className='font-bold text-foreground'>{stats.followers}</p>
          <p className='text-xs text-muted-foreground'>Followers</p>
        </div>
        <div className='text-center'>
          <p className='font-bold text-foreground'>{stats.following}</p>
          <p className='text-xs text-muted-foreground'>Following</p>
        </div>
        <div className='text-center'>
          <p className='font-bold text-foreground'>{stats.likes}</p>
          <p className='text-xs text-muted-foreground'>Likes</p>
        </div>
      </div>

      <div className='mb-6 flex gap-4'>
        <Link
          href='/saved'
          className='rounded-lg border border-border px-4 py-2 text-sm text-foreground hover:bg-secondary'
        >
          Saved Posts
        </Link>
        <Link
          href='/me/likes'
          className='rounded-lg border border-border px-4 py-2 text-sm text-foreground hover:bg-secondary'
        >
          My Likes
        </Link>
      </div>

      {/* Modal Edit Profile */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
          </DialogHeader>

          <div className='flex flex-col gap-4'>
            <div className='flex flex-col gap-2'>
              <Label htmlFor='name'>Name</Label>
              <Input
                id='name'
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className='flex flex-col gap-2'>
              <Label htmlFor='username'>Username</Label>
              <Input
                id='username'
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className='flex flex-col gap-2'>
              <Label htmlFor='phone'>Phone</Label>
              <Input
                id='phone'
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className='flex flex-col gap-2'>
              <Label htmlFor='avatarUrl'>Avatar URL</Label>
              <Input
                id='avatarUrl'
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
              />
            </div>
            <div className='flex flex-col gap-2'>
              <Label htmlFor='bio'>Bio</Label>
              <Textarea
                id='bio'
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
              />
            </div>

            <Button
              onClick={() => updateMutation.mutate()}
              disabled={updateMutation.isPending}
            >
              {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
