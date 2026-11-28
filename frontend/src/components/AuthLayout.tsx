import { m } from 'framer-motion';
import type { ReactNode } from 'react';
import { cardVariants, pageTransition, pageVariants } from '../motion';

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
      className="flex min-h-screen items-center justify-center px-4 py-12"
    >
      <m.section
        variants={cardVariants}
        transition={{ ...pageTransition, delay: 0.05 }}
        className="w-full max-w-md rounded-2xl border border-line bg-surface/90 p-8 shadow-sm"
      >
        <div className="mb-8 space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm text-muted">{subtitle}</p>
        </div>
        {children}
      </m.section>
    </m.main>
  );
}
