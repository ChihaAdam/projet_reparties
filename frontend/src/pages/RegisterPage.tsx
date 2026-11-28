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

export function RegisterPage() {
  const { isAuthenticated, register } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const mutation = useMutation({
    mutationFn: register,
    onSuccess: () => navigate('/app', { replace: true }),
  });

  if (isAuthenticated) {
    return <Navigate to="/app" replace />;
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    mutation.mutate({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      password,
    });
  };

  return (
    <AuthLayout title="Inscription" subtitle="Créez votre espace de conversation">
      <m.form
        onSubmit={handleSubmit}
        variants={formVariants}
        initial="hidden"
        animate="visible"
        className="space-y-5"
      >
        <m.label variants={fieldVariants} className="block space-y-2">
          <span className="text-sm font-medium">Nom d'utilisateur</span>
          <input
            type="text"
            required
            minLength={3}
            maxLength={50}
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="alice"
            className={inputClass}
          />
        </m.label>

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
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Au moins 8 caractères"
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
          Créer mon compte
        </m.button>
      </m.form>

      <p className="mt-6 text-sm text-muted">
        Déjà inscrit ?{' '}
        <Link to="/login" className="font-medium text-accent hover:underline">
          Connectez-vous
        </Link>
      </p>
    </AuthLayout>
  );
}
