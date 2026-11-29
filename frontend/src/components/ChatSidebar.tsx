import { LogOut, MessageSquarePlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ApiError } from '../api/errors';
import type { Chat } from '../services/chatService';
import { ThemeToggle } from './ThemeToggle';

type ChatSidebarProps = {
  chats: Chat[];
  activeChatId: number | null;
  username: string | undefined;
  onCreateChat: () => void;
  onLogout: () => void;
  isCreating: boolean;
  canCreateChat: boolean;
  error: unknown;
};

export function ChatSidebar({
  chats,
  activeChatId,
  username,
  onCreateChat,
  onLogout,
  isCreating,
  canCreateChat,
  error,
}: ChatSidebarProps) {
  return (
    <aside className="flex h-screen w-72 shrink-0 flex-col border-r border-line bg-surface/60 dark:border-navy-line dark:bg-navy-soft/60">
      <div className="flex items-center justify-between px-4 py-5">
        <Link to="/" className="w-32" aria-label="Accueil du chatbot">
          <img src="/logo-lightmode.png" alt="Logo clair du chatbot" className="w-full dark:hidden" />
          <img src="/logo-darkmode.png" alt="Logo sombre du chatbot" className="hidden w-full dark:block" />
        </Link>
        <ThemeToggle />
      </div>

      <div className="px-4 pb-4">
        <button
          type="button"
          onClick={onCreateChat}
          disabled={!canCreateChat}
          title={!canCreateChat && !isCreating ? 'Envoyez un message dans le chat actuel avant d’en créer un nouveau.' : undefined}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-gradient px-4 py-2.5 text-sm font-bold text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-60 dark:text-navy"
        >
          <MessageSquarePlus size={16} strokeWidth={2} />
          Nouveau chat
        </button>
        {error instanceof ApiError && (
          <p role="alert" className="mt-2 text-xs text-accent-deep dark:text-accent-soft">
            {error.message}
          </p>
        )}
      </div>

      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3" aria-label="Liste des chats">
        {chats.map((chat) => {
          const isActive = chat.id === activeChatId;

          return (
            <Link
              key={chat.id}
              to={`/app/chats/${chat.id}`}
              aria-current={isActive ? 'page' : undefined}
              className={`block truncate rounded-xl px-3 py-2.5 text-sm transition-colors ${
                isActive
                  ? 'bg-accent-soft/10 font-semibold text-ink dark:bg-accent-soft/10 dark:text-cream'
                  : 'text-muted hover:bg-line/50 dark:text-cream/70 dark:hover:bg-navy-line/60'
              }`}
            >
              {chat.title}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center gap-2 border-t border-line px-4 py-3 dark:border-navy-line">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-xs font-bold text-white dark:text-navy">
          {username?.charAt(0).toUpperCase() ?? '?'}
        </span>
        <span className="min-w-0 flex-1 truncate text-xs font-semibold text-ink dark:text-cream">
          {username}
        </span>
        <button
          type="button"
          onClick={onLogout}
          aria-label="Déconnexion"
          title="Déconnexion"
          className="rounded-lg p-1.5 text-muted transition-colors hover:text-accent dark:text-cream/60 dark:hover:text-accent-soft"
        >
          <LogOut size={16} strokeWidth={1.8} />
        </button>
      </div>
    </aside>
  );
}
