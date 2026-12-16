import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowRight,
  ClipboardPaste,
  Coins,
  Cpu,
  Flag,
  Globe,
  History as HistoryIcon,
  Lock,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { buttonClasses } from '../components/Button';
import { FeatureCard, StatCard, StepCard } from '../components/Cards';
import { Skeleton } from '../components/LoadingSpinner';
import { PageTransition } from '../components/Page';
import { RiskBadge } from '../components/RiskBadge';
import { HOME_STATS, SCAM_CATEGORIES, THREAT_TREND } from '../data/insights';
import { ASSESSMENT_TYPES, SAMPLE_SCAM_MESSAGE } from '../lib/constants';
import { formatRelative, truncate } from '../lib/utils';
import { historyService } from '../services/historyService';
import type { AssessmentResult } from '../types';

const FEATURES = [
  {
    Icon: MessageSquareText,
    title: 'SMS & WhatsApp analysis',
    description: 'Paste a suspicious message and instantly see if it’s asking for your OTP, BVN or an upfront fee.',
    to: '/assess?type=message',
  },
  {
    Icon: Globe,
    title: 'Website & link verification',
    description: 'Detect look-alike bank domains, risky extensions and shortened links before you tap.',
    to: '/assess?type=link',
  },
  {
    Icon: Coins,
    title: 'Crypto token scanner',
    description: 'Scan a contract for honeypots, unlocked liquidity, hidden mint functions and whale concentration.',
    to: '/assess?type=token',
    tag: 'New',
  },
  {
    Icon: Flag,
    title: 'Fraud reporting & history',
    description: 'Report scams to protect your community and keep a private record of everything you’ve checked.',
    to: '/report',
  },
];

const STEPS = [
  { Icon: ClipboardPaste, title: 'Paste', description: 'Copy the suspicious SMS, WhatsApp message, link or token address into TrustLayer.' },
  { Icon: Cpu, title: 'Analyze', description: 'Our engine checks it against known fraud patterns and returns a clear risk score in seconds.' },
  { Icon: ShieldCheck, title: 'Act', description: 'Follow the safety recommendation — ignore, verify through an official channel, or report it.' },
];

export function HomePage() {
  return (
    <PageTransition>
      <Hero />

      {/* Stats strip overlapping the hero */}
      <section aria-label="Platform statistics" className="container-page relative z-10 -mt-14">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {HOME_STATS.map((s) => (
            <StatCard key={s.label} value={s.value} suffix={s.suffix} label={s.label} description={s.description} />
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="container-page py-20" aria-labelledby="features-heading">
        <SectionHeading
          eyebrow="What we protect"
          id="features-heading"
          title="One trust layer for every scam channel"
          description="Fraudsters move between SMS, WhatsApp, fake websites and crypto. TrustLayer checks them all in one place."
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <FeatureCard key={f.title} {...f} />
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-slate-200 bg-white py-20" aria-labelledby="how-heading">
        <div className="container-page">
          <SectionHeading
            eyebrow="How it works"
            id="how-heading"
            title="From suspicious to certain in three steps"
            description="No sign-up, no jargon. Just a clear answer and what to do next."
          />
          <div className="relative mt-14 grid gap-12 md:grid-cols-3 md:gap-8">
            <div
              className="absolute left-[16.6%] right-[16.6%] top-8 hidden h-px bg-gradient-to-r from-teal-200 via-teal-400 to-teal-200 md:block"
              aria-hidden="true"
            />
            {STEPS.map((s, i) => (
              <StepCard key={s.title} step={i + 1} {...s} />
            ))}
          </div>
        </div>
      </section>

      <ThreatInsights />
      <RecentActivity />

      {/* Closing CTA */}
      <section className="container-page pb-20">
        <div className="relative overflow-hidden rounded-2xl bg-navy-900 px-6 py-12 sm:px-12">
          <div className="bg-grid absolute inset-0" aria-hidden="true" />
          <div className="absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-teal-500/20 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Received something suspicious?
              </h2>
              <p className="mt-2 text-slate-300">Check it in seconds — before you reply, click or pay.</p>
            </div>
            <Link to="/assess" className={buttonClasses('primary', 'lg')}>
              Start a Trust Assessment
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

/* ---------------------------------------------------------------------------- */

function Hero() {
  return (
    <section className="relative overflow-hidden bg-navy-900 pb-28 pt-12 sm:pt-20">
      <div className="bg-grid absolute inset-0" aria-hidden="true" />
      <div className="absolute -left-32 top-10 h-96 w-96 rounded-full bg-teal-500/10 blur-3xl" aria-hidden="true" />
      <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-navy-600/60 blur-3xl" aria-hidden="true" />

      <div className="container-page relative grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-xs font-medium text-teal-300 ring-1 ring-inset ring-white/10">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Built for Nigeria, Kenya, Ghana, South Africa & beyond
          </span>
          <h1 className="mt-6 text-4xl font-semibold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
            Protect yourself from fraud <span className="text-teal-400">across Africa</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">
            TrustLayer Africa helps everyday people spot scams before they lose money. Paste a message, link or crypto
            token and get a clear, explainable risk assessment in seconds.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/assess" className={buttonClasses('primary', 'lg')}>
              Start a Trust Assessment
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
            <Link to="/report" className={buttonClasses('inverse', 'lg')}>
              <Flag className="h-5 w-5" aria-hidden="true" />
              Report Fraud
            </Link>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-300">
            {[
              { Icon: Lock, text: 'Private by design' },
              { Icon: Zap, text: 'Results in seconds' },
              { Icon: ShieldCheck, text: 'Free for individuals' },
            ].map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-teal-400" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </motion.div>

        <HeroPreview />
      </div>
    </section>
  );
}

/** Mock product shot: an incoming SMS being scanned and flagged. */
function HeroPreview() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.15 }}
      className="relative mx-auto w-full max-w-md"
      aria-hidden="true"
    >
      <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 shadow-2xl shadow-black/30 backdrop-blur">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-2">
            <MessageSquareText className="h-4 w-4 text-teal-400" />
            Incoming SMS · +234 810 *** 4471
          </span>
          <span>now</span>
        </div>

        <div className="relative mt-4 overflow-hidden rounded-xl rounded-tl-sm bg-white p-4 text-sm leading-relaxed text-slate-700 [--scan-distance:96px]">
          {SAMPLE_SCAM_MESSAGE}
          <span className="absolute inset-x-0 top-0 h-8 animate-scan bg-gradient-to-b from-transparent via-teal-400/25 to-transparent" />
        </div>

        <div className="mt-4 rounded-xl bg-white p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <RiskBadge level="high" size="lg" />
            <span className="text-2xl font-bold tabular-nums text-slate-900">
              92<span className="text-sm font-medium text-slate-400">/100</span>
            </span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
            <motion.div
              className="h-full rounded-full bg-risk-high"
              initial={{ width: 0 }}
              animate={{ width: '92%' }}
              transition={{ duration: 1.2, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
          <ul className="mt-4 space-y-2 text-[13px] text-slate-600">
            {['Requests a one-time password (OTP)', 'Requests sensitive banking information', 'Promises an unexpected cash reward'].map(
              (r) => (
                <li key={r} className="flex items-center gap-2">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-risk-high" />
                  {r}
                </li>
              ),
            )}
          </ul>
        </div>
      </div>

      {/* Floating chips */}
      <div className="absolute -left-6 top-1/3 hidden rounded-xl bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-xl sm:flex sm:items-center sm:gap-2">
        <span className="h-2 w-2 rounded-full bg-risk-safe" /> jumia.com.ng · Safe
      </div>
      <div className="absolute -right-4 bottom-10 hidden rounded-xl bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-xl sm:flex sm:items-center sm:gap-2">
        <Coins className="h-3.5 w-3.5 text-risk-high" /> Honeypot detected
      </div>
    </motion.div>
  );
}

function SectionHeading({ eyebrow, title, description, id }: { eyebrow: string; title: string; description: string; id: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-teal-700">{eyebrow}</p>
      <h2 id={id} className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
        {title}
      </h2>
      <p className="mt-4 text-base leading-relaxed text-slate-500">{description}</p>
    </div>
  );
}

/* ---------------------------------------------------------------------------- */

function ThreatInsights() {
  return (
    <section className="container-page py-20" aria-labelledby="insights-heading">
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="card p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-teal-700">Threat intelligence</p>
              <h2 id="insights-heading" className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
                Assessments & scams flagged per month
              </h2>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-teal-500" /> Assessments
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-navy-700" /> Scams flagged
              </span>
            </div>
          </div>
          <div className="mt-6 h-64" role="img" aria-label="Area chart showing monthly assessments rising from 420 in January to 1,820 in November, with scams flagged rising from 118 to 441.">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={THREAT_TREND} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradAssess" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#14B8A6" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#14B8A6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradFlag" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#153460" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#153460" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                <Tooltip
                  cursor={{ stroke: '#CBD5E1' }}
                  contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 13, boxShadow: '0 8px 24px rgb(15 42 79 / 0.08)' }}
                />
                <Area type="monotone" dataKey="assessments" name="Assessments" stroke="#14B8A6" strokeWidth={2.5} fill="url(#gradAssess)" />
                <Area type="monotone" dataKey="flagged" name="Scams flagged" stroke="#153460" strokeWidth={2.5} fill="url(#gradFlag)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 text-xs text-slate-400">Sample data for demonstration.</p>
        </div>

        <div className="card p-6">
          <p className="text-sm font-semibold uppercase tracking-wider text-teal-700">Top scam types</p>
          <h3 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">What we’re flagging</h3>
          <ul className="mt-6 space-y-5">
            {SCAM_CATEGORIES.map((c, i) => (
              <li key={c.name}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">{c.name}</span>
                  <span className="font-semibold tabular-nums text-slate-900">{c.share}%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-navy-700 to-teal-500"
                    initial={{ width: 0 }}
                    whileInView={{ width: `${(c.share / SCAM_CATEGORIES[0].share) * 100}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------- */

function RecentActivity() {
  const [items, setItems] = useState<AssessmentResult[] | null>(null);

  useEffect(() => {
    let active = true;
    historyService.getAssessments().then((data) => active && setItems(data.slice(0, 3)));
    return () => {
      active = false;
    };
  }, []);

  if (items && items.length === 0) return <WhyTrustLayer />;

  return (
    <section className="container-page pb-20" aria-labelledby="recent-heading">
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 id="recent-heading" className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <HistoryIcon className="h-5 w-5 text-teal-600" aria-hidden="true" />
            Your recent activity
          </h2>
          <Link to="/history" className="inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:text-teal-600">
            View all <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <ul className="divide-y divide-slate-100">
          {items === null
            ? Array.from({ length: 3 }).map((_, i) => (
                <li key={i} className="flex items-center gap-4 px-6 py-4">
                  <Skeleton className="h-10 w-10 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-1/4" />
                  </div>
                  <Skeleton className="h-6 w-20 rounded-full" />
                </li>
              ))
            : items.map((item) => {
                const meta = ASSESSMENT_TYPES[item.type];
                return (
                  <li key={item.id} className="flex items-center gap-4 px-6 py-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600">
                      <meta.Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-800">{truncate(item.input, 90)}</p>
                      <p className="text-xs text-slate-500">
                        {meta.shortLabel} · {formatRelative(item.createdAt)}
                      </p>
                    </div>
                    <RiskBadge level={item.riskLevel} />
                  </li>
                );
              })}
        </ul>
      </div>
    </section>
  );
}

function WhyTrustLayer() {
  return (
    <section className="container-page pb-20">
      <div className="card grid gap-6 p-8 md:grid-cols-3">
        {[
          { title: 'Built for local scams', text: 'Tuned for naira prizes, BVN phishing, M-Pesa reversals and fake delivery fees.' },
          { title: 'Explainable results', text: 'Every score comes with clear reasons and a concrete next step — never a black box.' },
          { title: 'Private by default', text: 'Your assessments are stored on your device. We never sell or share your data.' },
        ].map((item) => (
          <div key={item.title}>
            <ShieldCheck className="h-6 w-6 text-teal-600" aria-hidden="true" />
            <h3 className="mt-3 font-semibold text-slate-900">{item.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-500">{item.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
