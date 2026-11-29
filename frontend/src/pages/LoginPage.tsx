import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { m } from 'framer-motion';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ApiError } from '../api/errors';
import { AuthLayout } from '../components/AuthLayout';
import { useAuth } from '../hooks/useAuth';
import { fieldVariants, formVariants } from '../motion';
import { inputClass, primaryButtonClass } from '../styles';

export function LoginPage() {
  const { isAuthenticated, isBootstrapping, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: () => navigate('/app', { replace: true }),
  });

  if (isBootstrapping) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 dark:bg-navy">
        <div className="flex items-center gap-3 text-sm text-muted dark:text-cream/70">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent" />
          Chargement...
        </div>
      </main>
    );
  }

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
            className="text-sm text-accent-deep dark:text-accent-soft"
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
          className={primaryButtonClass}
        >
          Se connecter
        </m.button>
      </m.form>

      <p className="mt-6 text-sm text-muted dark:text-cream/70">
        Pas encore de compte ?{' '}
        <Link to="/register" className="font-semibold text-accent hover:underline dark:text-accent-soft">
          Inscrivez-vous
        </Link>
      </p>
    </AuthLayout>
  );
}
