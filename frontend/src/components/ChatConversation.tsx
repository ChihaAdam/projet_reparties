import { Sparkles } from 'lucide-react';
import { ApiError } from '../api/errors';
import type { Message, MessageAuthor } from '../services/chatService';
import { MarkdownContent } from './MarkdownContent';
import { MessageComposer } from './MessageComposer';

type ChatConversationProps = {
  title: string | null;
  messages: Message[];
  pendingContent: string | null;
  waiting: boolean;
  error: unknown;
  onSubmit: (content: string) => void;
};

export function ChatConversation({
  title,
  messages,
  pendingContent,
  waiting,
  error,
  onSubmit,
}: ChatConversationProps) {
  const isEmpty = messages.length === 0 && pendingContent === null && !waiting;

  return (
    <section className="flex min-w-0 flex-1 flex-col">
      <div aria-hidden="true" className="h-0.5 w-full shrink-0 bg-brand-gradient" />

      <header className="border-b border-line px-6 py-5 dark:border-navy-line">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-2">
          <Sparkles size={16} className="text-accent dark:text-accent-soft" />
          <h1 className="truncate text-lg font-bold tracking-tight">
            {title ?? 'Nouvelle conversation'}
          </h1>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-10">
        {isEmpty && (
          <div className="mx-auto flex h-full max-w-3xl flex-col items-center justify-center gap-4 text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted dark:border-navy-line dark:bg-navy-soft/70 dark:text-cream/70">
              <Sparkles size={14} className="text-accent dark:text-accent-soft" />
              Votre assistant de conversation
            </span>
            <p className="text-lg font-bold tracking-tight">
              {title ? 'Aucun message pour le moment.' : 'Sélectionnez un chat ou créez-en un nouveau.'}
            </p>
            <p className="max-w-md text-sm leading-relaxed text-muted dark:text-cream/70">
              Posez vos questions, explorez vos idées et retrouvez vos échanges au même endroit.
            </p>
          </div>
        )}

        <div className="mx-auto w-full max-w-3xl space-y-6">
          {messages.map((message) => (
            <MessageBubble key={message.id} author={message.author} content={message.content} />
          ))}
          {pendingContent !== null && <MessageBubble author="user" content={pendingContent} />}
          {waiting && <MessageBubble author="assistant" content="waiting..." />}
        </div>

        {error instanceof ApiError && (
          <p role="alert" className="mx-auto mt-6 max-w-3xl text-sm text-accent-deep dark:text-accent-soft">
            {error.message}
          </p>
        )}
      </div>

      <MessageComposer onSubmit={onSubmit} disabled={title === null || waiting} />
    </section>
  );
}

function MessageBubble({ author, content }: { author: MessageAuthor; content: string }) {
  const isUser = author === 'user';

  return (
    <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
      <span className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-muted dark:text-cream/50">
        {isUser ? 'Vous' : 'Assistant'}
      </span>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? 'bg-ink text-cream dark:bg-cream dark:text-navy'
            : 'border border-line bg-surface/90 dark:border-navy-line dark:bg-navy-soft/90'
        }`}
      >
        {isUser ? (
          <span className="whitespace-pre-wrap">{content}</span>
        ) : (
          <MarkdownContent content={content} />
        )}
      </div>
    </div>
  );
}
