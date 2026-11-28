import { m } from 'framer-motion';
import {
  ArrowRight,
  MessageSquareText,
  Network,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ThemeToggle } from '../components/ThemeToggle';
import { useAuth } from '../hooks/useAuth';
import { fieldVariants, pageTransition, pageVariants } from '../motion';

const features = [
  {
    icon: MessageSquareText,
    title: 'Une conversation claire',
    description:
      'Une interface épurée, pensée pour enchaîner les questions et retrouver facilement vos échanges.',
  },
  {
    icon: Network,
    title: 'Une architecture distribuée',
    description:
      'Le frontend parle à la Gateway en REST, qui relaie l’authentification en RMI et les chats en CORBA.',
  },
  {
    icon: ShieldCheck,
    title: 'Des sessions maîtrisées',
    description:
      'Les tokens JWT sont signés et vérifiés par l’Auth Service ; le secret ne quitte jamais ce service.',
  },
];

export function HomePage() {
  const { isAuthenticated } = useAuth();
  const primaryHref = isAuthenticated ? '/app' : '/register';

  return (
    <m.main
      initial="initial"
      animate="animate"
      exit="exit"
      variants={pageVariants}
      transition={pageTransition}
      className="relative min-h-screen overflow-hidden bg-cream dark:bg-navy"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-brand-gradient opacity-10 blur-3xl dark:opacity-20"
      />

      <header className="relative mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link to="/" className="w-36 sm:w-44" aria-label="Accueil du chatbot">
          <img
            src="/logo-lightmode.png"
            alt="Logo clair du chatbot"
            className="w-full dark:hidden"
          />
          <img
            src="/logo-darkmode.png"
            alt="Logo sombre du chatbot"
            className="hidden w-full dark:block"
          />
        </Link>

        <nav className="flex items-center gap-2 sm:gap-4">
          <Link
            to="/login"
            className="hidden rounded-full px-4 py-2 text-sm font-semibold text-muted transition-colors hover:text-accent sm:block dark:text-cream/70 dark:hover:text-accent-soft"
          >
            Connexion
          </Link>
          <Link
            to="/register"
            className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-cream transition-colors hover:bg-accent dark:bg-cream dark:text-navy dark:hover:bg-accent-soft"
          >
            S’inscrire
          </Link>
          <ThemeToggle />
        </nav>
      </header>

      <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pb-16 pt-8 lg:grid-cols-2 lg:pb-24 lg:pt-16">
        <m.div
          variants={fieldVariants}
          className="max-w-xl space-y-7"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted dark:border-navy-line dark:bg-navy-soft/70 dark:text-cream/70">
            <Sparkles size={14} className="text-accent dark:text-accent-soft" />
            Chat LLM microservices
          </span>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Vos conversations,
            <span className="block bg-brand-gradient bg-clip-text text-transparent">
              sans détour.
            </span>
          </h1>

          <p className="text-base leading-relaxed text-muted sm:text-lg dark:text-cream/70">
            Posez vos questions, retrouvez vos chats et laissez l’assistant répondre.
            Une interface simple portée par une architecture REST, RMI et CORBA.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <m.div whileHover={{ y: -2 }} whileTap={{ scale: 0.99 }}>
              <Link
                to={primaryHref}
                className="inline-flex items-center gap-2 rounded-full bg-brand-gradient px-6 py-3 text-sm font-bold text-white shadow-sm dark:text-navy"
              >
                {isAuthenticated ? 'Ouvrir mon espace' : 'Commencer'}
                <ArrowRight size={16} />
              </Link>
            </m.div>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 text-sm font-semibold transition-colors hover:border-accent dark:border-navy-line dark:hover:border-accent-soft"
            >
              Se connecter
            </Link>
          </div>
        </m.div>

        <m.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ ...pageTransition, delay: 0.08 }}
          className="relative"
        >
          <div
            aria-hidden="true"
            className="absolute -inset-8 rounded-full bg-brand-gradient opacity-20 blur-3xl"
          />
          <div className="relative rounded-3xl border border-line bg-surface/80 p-6 shadow-sm backdrop-blur dark:border-navy-line dark:bg-navy-soft/80 sm:p-10">
            <img
              src="/logo-lightmode.png"
              alt="Identité visuelle claire du chatbot"
              className="mx-auto w-full max-w-xl dark:hidden"
            />
            <img
              src="/logo-darkmode.png"
              alt="Identité visuelle sombre du chatbot"
              className="mx-auto hidden w-full max-w-xl dark:block"
            />
          </div>
        </m.div>
      </section>

      <section className="relative mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-4 md:grid-cols-3">
          {features.map((feature) => (
            <m.article
              key={feature.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ ...pageTransition, delay: 0.04 }}
              className="space-y-3 rounded-2xl border border-line bg-surface/70 p-6 dark:border-navy-line dark:bg-navy-soft/70"
            >
              <feature.icon size={22} className="text-accent dark:text-accent-soft" />
              <h2 className="text-base font-bold">{feature.title}</h2>
              <p className="text-sm leading-relaxed text-muted dark:text-cream/70">
                {feature.description}
              </p>
            </m.article>
          ))}
        </div>
      </section>

      <footer className="relative mx-auto max-w-6xl px-6 pb-10 text-xs text-muted dark:text-cream/50">
        Chat LLM — projet de génie logiciel et systèmes d’information.
      </footer>
    </m.main>
  );
}
