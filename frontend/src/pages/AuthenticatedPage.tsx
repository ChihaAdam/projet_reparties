import { m } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { pageTransition, pageVariants } from '../motion';

export function AuthenticatedPage() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <m.main
      initial="initial"
      animate="animate"
      exit="exit"
      variants={pageVariants}
      transition={pageTransition}
      className="flex min-h-screen items-center justify-center px-4 dark:bg-navy"
    >
      <m.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...pageTransition, delay: 0.05 }}
        className="space-y-5 text-center"
      >
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            Bonjour {session?.username}
          </h1>
          <p className="text-sm text-muted dark:text-cream/70">Votre espace est prêt.</p>
        </div>
        <m.button
          type="button"
          onClick={handleLogout}
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.99 }}
          transition={{ duration: 0.15 }}
          className="rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold hover:border-accent dark:border-navy-line dark:bg-navy-soft dark:hover:border-accent-soft"
        >
          Déconnexion
        </m.button>
      </m.section>
    </m.main>
  );
}
