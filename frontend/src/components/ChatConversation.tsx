import { ApiError } from '../api/errors';
import type { Message, MessageAuthor } from '../services/chatService';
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
      <header className="border-b border-line px-6 py-4 dark:border-navy-line">
        <h1 className="truncate text-sm font-semibold">{title ?? 'Nouvelle conversation'}</h1>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-8">
        {isEmpty && (
          <p className="flex h-full items-center justify-center text-sm text-muted dark:text-cream/60">
            {title ? 'Aucun message pour le moment.' : 'Sélectionnez un chat ou créez-en un nouveau.'}
          </p>
        )}

        <div className="mx-auto w-full max-w-3xl space-y-5">
          {messages.map((message) => (
            <MessageBubble key={message.id} author={message.author} content={message.content} />
          ))}
          {pendingContent !== null && <MessageBubble author="user" content={pendingContent} />}
          {waiting && <MessageBubble author="assistant" content="waiting..." />}
        </div>

        {error instanceof ApiError && (
          <p role="alert" className="mx-auto mt-5 max-w-3xl text-sm text-accent-deep dark:text-accent-soft">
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
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isUser
            ? 'bg-ink text-cream dark:bg-cream dark:text-navy'
            : 'border border-line bg-surface dark:border-navy-line dark:bg-navy-soft'
        }`}
      >
        {content}
      </div>
    </div>
  );
}
