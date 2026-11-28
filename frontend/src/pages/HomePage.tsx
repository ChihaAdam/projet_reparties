import { m } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ThemeToggle } from '../components/ThemeToggle';
import { useAuth } from '../hooks/useAuth';
import { fieldVariants, pageTransition, pageVariants } from '../motion';

const highlights = [
  {
    number: '01',
    title: 'Posez la question',
    description:
      'Écrivez comme vous parlez. Pas de formulation à chercher, pas de jargon à connaître.',
  },
  {
    number: '02',
    title: 'Gardez le fil',
    description:
      'Vos échanges restent lisibles et faciles à reprendre, même après une pause.',
  },
  {
    number: '03',
    title: 'Avancez à votre rythme',
    description:
      'Une réponse claire, quand vous en avez besoin, sans vous interrompre.',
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
        className="pointer-events-none absolute -top-48 right-0 h-[460px] w-[620px] rounded-full bg-brand-gradient opacity-10 blur-3xl dark:opacity-20"
      />

      <header className="relative flex w-full items-center justify-between px-6 py-6 sm:px-8 lg:px-12">
        <Link to="/" className="w-40 sm:w-48" aria-label="Accueil du chatbot">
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

      <section className="relative w-full px-6 pb-16 pt-10 sm:px-8 lg:px-12 lg:pb-20 lg:pt-16">
        <div className="grid w-full items-center gap-12 lg:grid-cols-2">
          <m.div variants={fieldVariants} className="w-full space-y-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted dark:border-navy-line dark:bg-navy-soft/70 dark:text-cream/70">
              <Sparkles size={14} className="text-accent dark:text-accent-soft" />
              Votre assistant de conversation
            </span>

            <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Un espace pour
              <span className="block bg-brand-gradient bg-clip-text text-transparent">
                penser à voix haute.
              </span>
            </h1>

            <p className="max-w-3xl text-base leading-relaxed text-muted sm:text-lg dark:text-cream/70">
              Posez vos questions, explorez vos idées et retrouvez vos échanges au même
              endroit. Simple à prendre en main, sans détour.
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
            className="relative flex w-full justify-center lg:justify-end"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-8 rounded-full bg-brand-gradient opacity-10 blur-3xl dark:opacity-20"
            />
            <img
              src="/illustration.png"
              alt="Illustration d'une conversation avec l'assistant"
              className="relative w-full max-w-2xl object-contain"
            />
          </m.div>
        </div>
      </section>

      <section className="relative w-full px-6 pb-24 sm:px-8 lg:px-12">
        <p className="mb-8 text-xs font-bold uppercase tracking-[0.2em] text-muted dark:text-cream/50">
          Ce que vous y gagnez
        </p>
        <div className="grid w-full gap-8 sm:grid-cols-3">
          {highlights.map((highlight, index) => (
            <m.div
              key={highlight.number}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ ...pageTransition, delay: index * 0.04 }}
              className={`space-y-3 ${index > 0 ? 'sm:border-l sm:border-line sm:pl-8 dark:border-navy-line' : ''}`}
            >
              <span className="text-xs font-extrabold tracking-widest text-accent dark:text-accent-soft">
                {highlight.number}
              </span>
              <h2 className="text-lg font-bold tracking-tight">{highlight.title}</h2>
              <p className="max-w-sm text-sm leading-relaxed text-muted dark:text-cream/70">
                {highlight.description}
              </p>
            </m.div>
          ))}
        </div>
      </section>

      <footer className="relative w-full px-6 pb-10 text-xs text-muted sm:px-8 lg:px-12 dark:text-cream/50">
        Un endroit simple pour discuter avec votre assistant.
      </footer>
    </m.main>
  );
}
