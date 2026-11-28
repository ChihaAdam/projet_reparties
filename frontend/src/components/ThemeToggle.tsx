import { m } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <m.button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Activer le mode clair' : 'Activer le mode sombre'}
      aria-pressed={isDark}
      whileTap={{ scale: 0.94 }}
      transition={{ duration: 0.15 }}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface/80 text-ink transition-colors hover:border-accent hover:text-accent dark:border-navy-line dark:bg-navy-soft/80 dark:text-cream dark:hover:border-accent-soft dark:hover:text-accent-soft"
    >
      {isDark ? <Sun size={18} strokeWidth={1.8} /> : <Moon size={18} strokeWidth={1.8} />}
    </m.button>
  );
}
