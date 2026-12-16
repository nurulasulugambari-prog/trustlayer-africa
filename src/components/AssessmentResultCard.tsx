import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, CircleCheck, CircleX, Lightbulb, Quote } from 'lucide-react';
import { ASSESSMENT_TYPES, RISK_META } from '../lib/constants';
import { cn, formatDateTime, truncate } from '../lib/utils';
import type { AssessmentResult, Reason } from '../types';
import { RiskBadge } from './RiskBadge';
import { RiskGauge } from './RiskGauge';

interface AssessmentResultCardProps {
  result: AssessmentResult;
  /** Optional footer actions (Save / New / Report). */
  actions?: ReactNode;
  className?: string;
}

const reasonIcon: Record<Reason['severity'], { Icon: typeof AlertTriangle; className: string }> = {
  high: { Icon: AlertTriangle, className: 'text-risk-high bg-red-50' },
  medium: { Icon: AlertTriangle, className: 'text-amber-600 bg-amber-50' },
  ok: { Icon: CheckCircle2, className: 'text-teal-600 bg-teal-50' },
};

const listVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.2 } },
};
const itemVariants = {
  hidden: { opacity: 0, x: -6 },
  show: { opacity: 1, x: 0 },
};

/**
 * The full assessment result panel. Used on /assess and inside the History
 * detail modal, so any visual change here applies to both.
 */
export function AssessmentResultCard({ result, actions, className }: AssessmentResultCardProps) {
  const risk = RISK_META[result.riskLevel];
  const typeMeta = ASSESSMENT_TYPES[result.type];
  const flagged = result.riskLevel === 'high' || result.riskLevel === 'medium';
  const allClear = result.reasons.every((r) => r.severity === 'ok');
  const isToken = result.type === 'token' && result.checks;

  return (
    <article
      aria-label={`Assessment result: ${risk.label}, score ${result.score} out of 100`}
      className={cn('overflow-hidden rounded-xl border border-slate-200 bg-white shadow-md', className)}
    >
      {/* Classification banner */}
      <header className={cn('flex flex-col gap-4 border-b px-6 py-5 sm:flex-row sm:items-center sm:justify-between', risk.banner)}>
        <div className="flex items-center gap-4">
          <span className={cn('grid h-12 w-12 shrink-0 place-items-center rounded-xl', risk.iconWrap)}>
            <risk.Icon className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {isToken ? 'Token verdict' : 'Risk classification'}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <RiskBadge level={result.riskLevel} size="lg" />
              {result.verdict && (
                <span
                  className={cn(
                    'rounded-full px-3 py-1.5 text-sm font-semibold',
                    result.verdict === 'Legit Token' ? 'bg-emerald-600 text-white' : 'bg-navy-900 text-white',
                  )}
                >
                  {result.verdict}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <typeMeta.Icon className="h-4 w-4" aria-hidden="true" />
          <span>{typeMeta.shortLabel}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={result.createdAt}>{formatDateTime(result.createdAt)}</time>
        </div>
      </header>

      {/* Score + content */}
      <div className="grid gap-6 p-6 md:grid-cols-[200px_1fr]">
        <div className="flex flex-col items-center justify-center rounded-xl bg-slate-50 p-5 ring-1 ring-inset ring-slate-100">
          <RiskGauge score={result.score} level={result.riskLevel} />
          <p className="mt-3 text-sm font-semibold text-slate-700">Risk score</p>
          <p className="text-xs text-slate-400">Illustrative sample score</p>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <p
            className={cn(
              'flex items-center gap-2 text-base font-semibold',
              flagged ? (result.riskLevel === 'high' ? 'text-red-700' : 'text-amber-700') : 'text-emerald-700',
            )}
          >
            {flagged ? (
              <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            )}
            {result.statusLine}
          </p>

          <figure className="relative rounded-xl border border-slate-200 bg-white p-4 pl-11">
            <Quote className="absolute left-4 top-4 h-4 w-4 text-slate-300" aria-hidden="true" />
            <figcaption className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
              {result.type === 'message' ? 'Analysed message' : result.type === 'link' ? 'Analysed link' : 'Contract address'}
            </figcaption>
            <blockquote
              className={cn(
                'text-sm leading-relaxed text-slate-700',
                result.type !== 'message' && 'break-all font-mono text-[13px]',
              )}
            >
              {result.type === 'message' ? `“${truncate(result.input, 260)}”` : truncate(result.input, 120)}
            </blockquote>
          </figure>

          {result.meta && result.meta.length > 0 && (
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {result.meta.map((item) => (
                <div key={item.label} className="min-w-0 rounded-lg bg-slate-50 px-3 py-2 ring-1 ring-inset ring-slate-100">
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{item.label}</dt>
                  <dd className="truncate text-sm font-medium text-slate-800" title={item.value}>
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>

      <div className="space-y-6 px-6 pb-6">
        {/* Reasons (messages & links) or contract checks (tokens) */}
        {isToken ? (
          <section aria-labelledby={`checks-${result.id}`}>
            <h3 id={`checks-${result.id}`} className="mb-3 text-sm font-semibold text-slate-900">
              Contract checks
            </h3>
            <motion.ul variants={listVariants} initial="hidden" animate="show" className="grid gap-2 sm:grid-cols-2">
              {result.checks!.map((check) => (
                <motion.li
                  key={check.id}
                  variants={itemVariants}
                  className={cn(
                    'flex items-start gap-3 rounded-lg border p-3',
                    check.passed ? 'border-slate-200 bg-white' : 'border-red-100 bg-red-50/50',
                  )}
                >
                  {check.passed ? (
                    <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-risk-safe" aria-label="Passed" />
                  ) : (
                    <CircleX className="mt-0.5 h-5 w-5 shrink-0 text-risk-high" aria-label="Failed" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900">{check.label}</p>
                    <p className="text-xs leading-relaxed text-slate-500">{check.detail}</p>
                  </div>
                </motion.li>
              ))}
            </motion.ul>
          </section>
        ) : (
          <section aria-labelledby={`reasons-${result.id}`}>
            <h3 id={`reasons-${result.id}`} className="mb-3 text-sm font-semibold text-slate-900">
              {allClear ? 'What we checked' : 'Reasons for the warning'}
            </h3>
            <motion.ul variants={listVariants} initial="hidden" animate="show" className="space-y-2">
              {result.reasons.map((reason) => {
                const { Icon, className: iconClass } = reasonIcon[reason.severity];
                return (
                  <motion.li key={reason.text} variants={itemVariants} className="flex items-center gap-3 text-sm text-slate-700">
                    <span className={cn('grid h-7 w-7 shrink-0 place-items-center rounded-full', iconClass)}>
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    {reason.text}
                  </motion.li>
                );
              })}
            </motion.ul>
          </section>
        )}

        {/* Safety recommendation */}
        <aside className={cn('flex gap-3 rounded-xl border p-4', risk.callout)} aria-label="Safety recommendation">
          <Lightbulb className={cn('mt-0.5 h-5 w-5 shrink-0', risk.calloutIcon)} aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold">Safety recommendation</p>
            <p className="mt-1 text-sm leading-relaxed opacity-90">{result.recommendation}</p>
          </div>
        </aside>
      </div>

      {actions && (
        <footer className="flex flex-wrap gap-3 border-t border-slate-200 bg-slate-50/70 px-6 py-4">{actions}</footer>
      )}
    </article>
  );
}
