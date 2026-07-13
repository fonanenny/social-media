'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSelector } from 'react-redux';
import type { RootState } from '@/app/store';

export default function BottomNav() {
  const pathname = usePathname();
  const user = useSelector((state: RootState) => state.auth.user);

  // Bottom nav cuma muncul kalau user sudah login
  if (!user) return null;

  return (
    <div className='fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-6 rounded-full border border-border bg-card px-6 py-3 shadow-lg'>
      <Link href='/' className='flex flex-col items-center gap-1'>
        <img
          src='/icon-home.png'
          alt='Home'
          className={`h-6 w-6 ${pathname === '/' ? 'opacity-100' : 'opacity-50'}`}
        />
        <span className='text-xs text-foreground'>Home</span>
      </Link>

      <Link href='/posts/create'>
        <div className='flex h-12 w-12 items-center justify-center rounded-full bg-primary'>
          <img src='/icon-add.png' alt='Add Post' className='h-6 w-6' />
        </div>
      </Link>

      <Link href='/me' className='flex flex-col items-center gap-1'>
        <img
          src='/icon-profile.png'
          alt='Profile'
          className={`h-6 w-6 ${pathname === '/me' ? 'opacity-100' : 'opacity-50'}`}
        />
        <span className='text-xs text-foreground'>Profile</span>
      </Link>
    </div>
  );
}
