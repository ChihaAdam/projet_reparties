import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function AuthenticatedPage() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <section className="space-y-5 text-center">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            Bonjour {session?.username}
          </h1>
          <p className="text-sm text-muted">Votre espace est prêt.</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-xl border border-line bg-surface px-4 py-2 text-sm font-medium hover:border-accent"
        >
          Déconnexion
        </button>
      </section>
    </main>
  );
}
