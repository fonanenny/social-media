'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '@/features/auth/authSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { RootState } from '@/app/store';

export default function Navbar() {
  const router = useRouter();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);

  const handleLogout = () => {
    dispatch(logout());
    localStorage.removeItem('token');
    router.push('/login');
  };

  return (
    <nav className='flex items-center justify-between border-b border-border px-8 py-4'>
      <Link href='/' className='text-xl font-bold text-foreground'>
        Sociality
      </Link>

      <div className='w-full max-w-md'>
        <Input type='text' placeholder='Search' />
      </div>

      <div className='flex items-center gap-4'>
        {user ? (
          <>
            <span className='text-sm text-foreground'>{user.name}</span>
            <Button variant='outline' size='sm' onClick={handleLogout}>
              Logout
            </Button>
          </>
        ) : (
          <>
            <Link href='/login'>
              <Button variant='outline' size='sm'>
                Login
              </Button>
            </Link>
            <Link href='/register'>
              <Button size='sm'>Register</Button>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
