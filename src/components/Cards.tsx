import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { animate, motion, useInView } from 'framer-motion';
import { ArrowRight, type LucideIcon } from 'lucide-react';

/* ---------------------------------- Feature --------------------------------- */

interface FeatureCardProps {
  Icon: LucideIcon;
  title: string;
  description: string;
  to: string;
  tag?: string;
}

export function FeatureCard({ Icon, title, description, to, tag }: FeatureCardProps) {
  return (
    <Link
      to={to}
      className="group relative flex h-full flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
    >
      <div className="flex items-start justify-between">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-teal-50 text-teal-600 ring-1 ring-inset ring-teal-100 transition group-hover:bg-teal-500 group-hover:text-navy-900">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        {tag && (
          <span className="rounded-full bg-navy-900 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-teal-400">
            {tag}
          </span>
        )}
      </div>
      <h3 className="mt-5 text-base font-semibold tracking-tight text-slate-900">{title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500">{description}</p>
      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700">
        Try it
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </span>
    </Link>
  );
}

/* ----------------------------------- Stat ----------------------------------- */

interface StatCardProps {
  value: number;
  suffix?: string;
  label: string;
  description?: string;
}

/** Number counts up from zero the first time the card scrolls into view. */
export function StatCard({ value, suffix = '', label, description }: StatCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value]);

  return (
    <div ref={ref} className="rounded-xl border border-slate-200 bg-white p-6 shadow-card">
      <p className="text-3xl font-bold tabular-nums tracking-tight text-navy-900 sm:text-4xl">
        <span className="sr-only">
          {value.toLocaleString('en-US')}
          {suffix}
        </span>
        <span aria-hidden="true">
          {display.toLocaleString('en-US')}
          <span className="text-teal-500">{suffix}</span>
        </span>
      </p>
      <p className="mt-1 text-sm font-semibold text-slate-800">{label}</p>
      {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
    </div>
  );
}

/* ----------------------------------- Step ----------------------------------- */

interface StepCardProps {
  step: number;
  Icon: LucideIcon;
  title: string;
  description: string;
}

export function StepCard({ step, Icon, title, description }: StepCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.45, delay: step * 0.1 }}
      className="relative flex flex-col items-center text-center"
    >
      <div className="relative">
        <span className="grid h-16 w-16 place-items-center rounded-2xl bg-navy-900 text-teal-400 shadow-lg shadow-navy-900/20">
          <Icon className="h-7 w-7" aria-hidden="true" />
        </span>
        <span className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-teal-500 text-xs font-bold text-navy-900 ring-4 ring-white">
          {step}
        </span>
      </div>
      <h3 className="mt-5 text-lg font-semibold tracking-tight text-slate-900">{title}</h3>
      <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-500">{description}</p>
    </motion.div>
  );
}
