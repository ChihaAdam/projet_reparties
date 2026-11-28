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
  error: unknown;
};

export function ChatSidebar({
  chats,
  activeChatId,
  username,
  onCreateChat,
  onLogout,
  isCreating,
  error,
}: ChatSidebarProps) {
  return (
    <aside className="flex h-screen w-72 shrink-0 flex-col border-r border-line bg-surface/70 dark:border-navy-line dark:bg-navy-soft/70">
      <div className="flex items-center justify-between px-4 py-4">
        <span className="text-sm font-bold tracking-tight">Chat LLM</span>
        <ThemeToggle />
      </div>

      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={onCreateChat}
          disabled={isCreating}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-line px-3 py-2.5 text-sm font-semibold transition-colors hover:border-accent disabled:cursor-not-allowed disabled:opacity-60 dark:border-navy-line dark:hover:border-accent-soft"
        >
          <MessageSquarePlus size={16} strokeWidth={1.8} />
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
              className={`block truncate rounded-lg px-3 py-2 text-sm transition-colors ${
                isActive
                  ? 'bg-line/70 font-semibold dark:bg-navy-line'
                  : 'text-muted hover:bg-line/40 dark:text-cream/70 dark:hover:bg-navy-line/50'
              }`}
            >
              {chat.title}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-3 dark:border-navy-line">
        <span className="min-w-0 truncate text-xs text-muted dark:text-cream/60">{username}</span>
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
