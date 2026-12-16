import { Spinner } from '@/components/ui/spinner';
import { api } from '@/lib/api';
import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation, useOutletContext } from 'react-router-dom';

export type User = { id: string; email: string; name: string };

export function ProtectedRoute() {
  const location = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<'checking' | 'ok' | 'denied'>('checking');

  useEffect(() => {
    let cancelled = false;
    api
      .get<User>('/users/me')
      .then(({ data }) => { if (!cancelled) { setUser(data); setStatus('ok'); } })
      .catch(() => { if (!cancelled) setStatus('denied'); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const onLogout = () => setStatus('denied');
    window.addEventListener('auth:logout', onLogout);
    return () => window.removeEventListener('auth:logout', onLogout);
  }, []);

  if (status === 'checking') return <Spinner />;
  if (status === 'denied') return <Navigate to="/login" replace state={{ from: location }} />;

  return <Outlet context={user} />;
}

export const useCurrentUser = () => useOutletContext<User>();