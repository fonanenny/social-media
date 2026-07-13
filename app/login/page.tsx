'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { api } from '@/lib/axios';
import { setCredentials } from '@/features/auth/authSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useDispatch();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      // asumsi response.data = { user, token } atau { data: { user, token } }
      const payload = response.data.data ?? response.data;

      dispatch(setCredentials(payload));
      localStorage.setItem('token', payload.token);

      router.push('/');
    } catch (err) {
      setError('Login gagal. Cek email & password.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='flex min-h-screen items-center justify-center'>
      <div className='w-full max-w-[380px]'>
        <h1 className='mb-1 text-2xl font-bold text-foreground'>Login</h1>
        <p className='mb-6 text-sm text-muted-foreground'>
          Sign in to your account
        </p>

        <div className='flex flex-col gap-4'>
          <div className='flex flex-col gap-2'>
            <Label htmlFor='email'>Email</Label>
            <Input
              id='email'
              type='email'
              placeholder='Enter your email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className='flex flex-col gap-2'>
            <Label htmlFor='password'>Password</Label>
            <Input
              id='password'
              type='password'
              placeholder='Enter your password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p className='text-sm text-destructive'>{error}</p>}

          <Button onClick={handleLogin} disabled={loading} className='mt-2'>
            {loading ? 'Loading...' : 'Login'}
          </Button>
        </div>
      </div>
    </div>
  );
}
