import { m } from 'framer-motion';
import type { ReactNode } from 'react';
import { cardVariants, pageTransition, pageVariants } from '../motion';
import { ThemeToggle } from './ThemeToggle';

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <m.main
      initial="initial"
      animate="animate"
      exit="exit"
      variants={pageVariants}
      transition={pageTransition}
      className="relative flex min-h-screen items-center justify-center px-4 py-12 dark:bg-navy"
    >
      <div className="absolute right-4 top-4 sm:right-8 sm:top-8">
        <ThemeToggle />
      </div>

      <m.section
        variants={cardVariants}
        transition={{ ...pageTransition, delay: 0.05 }}
        className="w-full max-w-md rounded-2xl border border-line bg-surface/90 p-8 shadow-sm dark:border-navy-line dark:bg-navy-soft/90"
      >
        <div className="mb-8 space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm text-muted dark:text-cream/70">{subtitle}</p>
        </div>
        {children}
      </m.section>
    </m.main>
  );
}
