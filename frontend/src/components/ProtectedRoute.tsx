import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 dark:bg-navy">
        <div className="flex items-center gap-3 text-sm text-muted dark:text-cream/70">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent" />
          Chargement de la session...
        </div>
      </main>
    );
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}
