import { ArrowUp } from 'lucide-react';
import { useState, type FormEvent } from 'react';

type MessageComposerProps = {
  onSubmit: (content: string) => void;
  disabled: boolean;
};

export function MessageComposer({ onSubmit, disabled }: MessageComposerProps) {
  const [content, setContent] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedContent = content.trim();

    if (!trimmedContent || disabled) {
      return;
    }

    setContent('');
    onSubmit(trimmedContent);
  };

  return (
    <form onSubmit={handleSubmit} className="border-t border-line px-6 py-5 dark:border-navy-line">
      <div className="mx-auto flex w-full max-w-3xl items-end gap-2 rounded-2xl border border-line bg-surface/90 px-3 py-2 shadow-sm focus-within:border-accent-soft dark:border-navy-line dark:bg-navy-soft/90">
        <textarea
          aria-label="Votre message"
          rows={1}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Écrivez votre message..."
          disabled={disabled}
          className="max-h-40 min-h-8 flex-1 resize-none bg-transparent py-1.5 text-sm outline-none placeholder:text-muted/70 disabled:opacity-60 dark:text-cream dark:placeholder:text-cream/40"
        />
        <button
          type="submit"
          aria-label="Envoyer le message"
          disabled={disabled || content.trim().length === 0}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 dark:text-navy"
        >
          <ArrowUp size={18} strokeWidth={2} />
        </button>
      </div>
    </form>
  );
}
