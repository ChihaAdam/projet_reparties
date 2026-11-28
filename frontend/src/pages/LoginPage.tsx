import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { m } from 'framer-motion';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ApiError } from '../api/errors';
import { AuthLayout } from '../components/AuthLayout';
import { useAuth } from '../hooks/useAuth';
import { fieldVariants, formVariants } from '../motion';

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
      <m.form
        onSubmit={handleSubmit}
        variants={formVariants}
        initial="hidden"
        animate="visible"
        className="space-y-5"
      >
        <m.label variants={fieldVariants} className="block space-y-2">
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
        </m.label>

        <m.label variants={fieldVariants} className="block space-y-2">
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
        </m.label>

        {mutation.isError && (
          <m.p
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            role="alert"
            className="text-sm text-red-700"
          >
            {mutation.error instanceof ApiError
              ? mutation.error.message
              : 'Une erreur est survenue'}
          </m.p>
        )}

        <m.button
          type="submit"
          disabled={mutation.isPending}
          whileHover={mutation.isPending ? undefined : { y: -1 }}
          whileTap={mutation.isPending ? undefined : { scale: 0.99 }}
          transition={{ duration: 0.15 }}
          className="w-full rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Se connecter
        </m.button>
      </m.form>

      <p className="mt-6 text-sm text-muted">
        Pas encore de compte ?{' '}
        <Link to="/register" className="font-medium text-accent hover:underline">
          Inscrivez-vous
        </Link>
      </p>
    </AuthLayout>
  );
}
