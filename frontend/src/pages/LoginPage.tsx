import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ApiError } from '../api/errors';
import { AuthLayout } from '../components/AuthLayout';
import { useAuth } from '../hooks/useAuth';

const inputClass =
  'w-full rounded-xl border border-line bg-cream/40 px-4 py-2.5 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-accent';

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: () => navigate('/app', { replace: true }),
  });

  if (isAuthenticated) {
    return <Navigate to="/app" replace />;
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    mutation.mutate({ email: email.trim().toLowerCase(), password });
  };

  return (
    <AuthLayout title="Connexion" subtitle="Reprenez vos conversations">
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="block space-y-2">
          <span className="text-sm font-medium">Email</span>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="alice@example.com"
            className={inputClass}
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-medium">Mot de passe</span>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Votre mot de passe"
            className={inputClass}
          />
        </label>

        {mutation.isError && (
          <p role="alert" className="text-sm text-red-700">
            {mutation.error instanceof ApiError
              ? mutation.error.message
              : 'Une erreur est survenue'}
          </p>
        )}

        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Se connecter
        </button>
      </form>

      <p className="mt-6 text-sm text-muted">
        Pas encore de compte ?{' '}
        <Link to="/register" className="font-medium text-accent hover:underline">
          Inscrivez-vous
        </Link>
      </p>
    </AuthLayout>
  );
}
