import { useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Copy,
  FileCheck2,
  HeartHandshake,
  ListChecks,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Button, buttonClasses } from '../components/Button';
import { Input, Select, Textarea } from '../components/FormControls';
import { PageHeader, PageTransition } from '../components/Page';
import { useToast } from '../components/Toast';
import { REPORT_TYPES } from '../lib/constants';
import { submitReport } from '../services/reportService';
import type { FraudReport, ReportType } from '../types';

interface Prefill {
  type?: ReportType;
  content?: string;
}

interface FormErrors {
  content?: string;
  email?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const TIPS = [
  'Include the exact message text or link, if you still have it.',
  'Add the phone number, account number or wallet the scammer used.',
  'Never include your own passwords, PINs or OTPs in a report.',
  'If you lost money, contact your bank immediately as well.',
];

export function ReportPage() {
  const location = useLocation();
  const prefill = (location.state as { prefill?: Prefill } | null)?.prefill;
  const toast = useToast();

  const [type, setType] = useState<ReportType>(prefill?.type ?? 'SMS scam');
  const [content, setContent] = useState(prefill?.content ?? '');
  const [contact, setContact] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<FraudReport | null>(null);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!content.trim()) next.content = 'Please describe what happened or paste the scam content.';
    else if (content.trim().length < 10) next.content = 'Please add a little more detail (at least 10 characters).';
    if (email.trim() && !EMAIL_PATTERN.test(email.trim())) next.email = 'Enter a valid email address, or leave it blank.';
    return next;
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      const report = await submitReport({ type, content, contact, email });
      setSubmitted(report);
      toast({ title: 'Report submitted', description: `Reference ${report.reference}` });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      toast({ title: 'Could not submit report', description: 'Please try again.', variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setSubmitted(null);
    setType('SMS scam');
    setContent('');
    setContact('');
    setEmail('');
    setErrors({});
  };

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Community protection"
        title="Report Fraud"
        description="Seen a scam? Tell us about it. Every report strengthens TrustLayer’s detection and helps warn others."
      />

      <div className="container-page relative -mt-12 grid gap-6 pb-20 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          {submitted ? (
            <SuccessCard report={submitted} onReset={reset} />
          ) : (
            <form onSubmit={onSubmit} noValidate className="card space-y-6 p-6" aria-label="Fraud report">
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-slate-900">Report details</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Fields marked <span className="text-risk-high">*</span> are required.
                </p>
              </div>

              <Select
                label="Report type"
                options={REPORT_TYPES}
                value={type}
                onChange={(e) => setType(e.target.value as ReportType)}
                required
              />

              <Textarea
                label="Content / description"
                required
                rows={6}
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  if (errors.content) setErrors((er) => ({ ...er, content: undefined }));
                }}
                placeholder="Paste the scam message or describe what happened — what they asked for, how they contacted you, and when."
                error={errors.content}
                hint={`${content.length}/2000 characters`}
                maxLength={2000}
              />

              <div className="grid gap-6 sm:grid-cols-2">
                <Input
                  label="Suspected contact / link / account"
                  optional
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="e.g. +234 810 000 0000 or scam-site.xyz"
                />
                <Input
                  label="Your email"
                  optional
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((er) => ({ ...er, email: undefined }));
                  }}
                  placeholder="For follow-up only"
                  error={errors.email}
                  hint="We’ll only use this to update you on your report."
                />
              </div>

              <div className="flex flex-col-reverse gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-center gap-2 text-xs text-slate-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                  Reports are reviewed by the TrustLayer safety team.
                </p>
                <Button
                  type="submit"
                  size="lg"
                  loading={submitting}
                  loadingText="Submitting..."
                  leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
                  className="w-full sm:w-auto"
                >
                  Submit Report
                </Button>
              </div>
            </form>
          )}
        </div>

        {/* Side panel */}
        <aside className="min-w-0 space-y-6">
          <div className="relative overflow-hidden rounded-xl bg-navy-900 p-6 text-white shadow-md">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-teal-500/20 blur-2xl" aria-hidden="true" />
            <HeartHandshake className="relative h-8 w-8 text-teal-400" aria-hidden="true" />
            <h2 className="relative mt-4 text-lg font-semibold tracking-tight">Your report helps protect the community</h2>
            <p className="relative mt-2 text-sm leading-relaxed text-slate-300">
              Scammers reuse the same numbers, links and scripts. When you report one, we can warn thousands of others
              before they fall for it.
            </p>
            <div className="relative mt-5 flex items-center gap-3 rounded-lg bg-white/5 p-3 ring-1 ring-inset ring-white/10">
              <Users className="h-5 w-5 text-teal-400" aria-hidden="true" />
              <p className="text-sm">
                <span className="font-semibold">1,870+</span> <span className="text-slate-300">community reports this year</span>
              </p>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <ListChecks className="h-5 w-5 text-teal-600" aria-hidden="true" />
              Tips for a useful report
            </h2>
            <ul className="mt-4 space-y-3">
              {TIPS.map((tip) => (
                <li key={tip} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-600">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" aria-hidden="true" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </PageTransition>
  );
}

function SuccessCard({ report, onReset }: { report: FraudReport; onReset: () => void }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(report.reference);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable — reference is still visible.
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35 }}
      className="card p-8 text-center sm:p-12"
      role="status"
    >
      <motion.span
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.1 }}
        className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-teal-50 ring-8 ring-teal-50/50"
      >
        <FileCheck2 className="h-8 w-8 text-teal-600" aria-hidden="true" />
      </motion.span>
      <h2 className="mt-6 text-2xl font-semibold tracking-tight text-slate-900">Report submitted</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
        Thank you for helping keep the community safe. Our team will review your report
        {report.email ? ' and email you with any updates.' : '.'}
      </p>

      <div className="mx-auto mt-6 inline-flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 py-2 pl-4 pr-2">
        <span className="text-sm text-slate-500">Reference</span>
        <span className="font-mono text-base font-semibold text-navy-900">#{report.reference}</span>
        <button
          type="button"
          onClick={copy}
          className="rounded-lg p-2 text-slate-500 transition hover:bg-white hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
          aria-label="Copy reference number"
        >
          {copied ? <Check className="h-4 w-4 text-teal-600" /> : <Copy className="h-4 w-4" />}
        </button>
      </div>

      <dl className="mx-auto mt-8 grid max-w-md grid-cols-2 gap-3 text-left">
        <div className="rounded-lg bg-slate-50 px-4 py-3">
          <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Type</dt>
          <dd className="mt-0.5 text-sm font-medium text-slate-800">{report.type}</dd>
        </div>
        <div className="rounded-lg bg-slate-50 px-4 py-3">
          <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Status</dt>
          <dd className="mt-0.5 text-sm font-medium text-slate-800">{report.status}</dd>
        </div>
      </dl>

      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link to="/history?tab=reports" className={buttonClasses('primary', 'md')}>
          View in History <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Button variant="secondary" onClick={onReset}>
          Submit another report
        </Button>
      </div>
    </motion.div>
  );
}
