'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { logout } from '@/features/auth/authSlice';
import { searchUsers } from '@/features/profile/profileApi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import type { RootState } from '@/app/store';

export default function Navbar() {
  const router = useRouter();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedTerm, setDebouncedTerm] = useState('');
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedTerm(searchTerm);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data: results, isLoading } = useQuery({
    queryKey: ['searchUsers', debouncedTerm],
    queryFn: () => searchUsers(debouncedTerm),
    enabled: debouncedTerm.trim().length > 0,
  });

  const handleLogout = () => {
    dispatch(logout());
    localStorage.removeItem('token');
    router.push('/login');
  };

  return (
    <nav className='relative flex items-center justify-between border-b border-border px-8 py-4'>
      <Link href='/' className='flex items-center gap-2'>
        <img src='/logo-sociality.png' alt='Sociality' className='h-8 w-auto' />
      </Link>

      <div className='relative w-full max-w-md'>
        <Input
          type='text'
          placeholder='Search'
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setShowResults(true);
          }}
          onFocus={() => setShowResults(true)}
          onBlur={() => setTimeout(() => setShowResults(false), 150)}
        />

        {showResults && debouncedTerm.trim() !== '' && (
          <div className='absolute top-full mt-2 w-full rounded-lg border border-border bg-card p-2 shadow-lg'>
            {isLoading && (
              <p className='p-2 text-sm text-muted-foreground'>Mencari...</p>
            )}

            {results && results.length === 0 && (
              <p className='p-2 text-sm text-muted-foreground'>
                No results found
              </p>
            )}

            {results?.map((u) => (
              <Link
                key={u.id}
                href={`/profile/${u.username}`}
                className='flex items-center gap-3 rounded-md p-2 hover:bg-secondary'
              >
                <Avatar className='h-8 w-8'>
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
        )}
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
