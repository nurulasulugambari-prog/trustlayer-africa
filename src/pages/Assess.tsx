import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Flag,
  Lock,
  RotateCcw,
  Save,
  ScanSearch,
  ShieldCheck,
} from 'lucide-react';
import { AssessmentResultCard } from '../components/AssessmentResultCard';
import { Button } from '../components/Button';
import { Textarea } from '../components/FormControls';
import { LoadingSpinner, Skeleton } from '../components/LoadingSpinner';
import { PageHeader, PageTransition } from '../components/Page';
import { Tabs, type TabItem } from '../components/Tabs';
import { useToast } from '../components/Toast';
import { ASSESSMENT_TYPES, REPORT_TYPE_FOR_ASSESSMENT } from '../lib/constants';
import { cn } from '../lib/utils';
import { ANALYSIS_LATENCY_MS, AnalysisError, analyze } from '../services/analyze';
import { historyService } from '../services/historyService';
import type { AssessmentResult, AssessmentType } from '../types';

const TABS: TabItem<AssessmentType>[] = (Object.keys(ASSESSMENT_TYPES) as AssessmentType[]).map((id) => ({
  id,
  label: ASSESSMENT_TYPES[id].label,
  Icon: ASSESSMENT_TYPES[id].Icon,
}));

const isAssessmentType = (v: string | null): v is AssessmentType => v === 'message' || v === 'link' || v === 'token';

export function AssessPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialType = searchParams.get('type');
  const [type, setType] = useState<AssessmentType>(isAssessmentType(initialType) ? initialType : 'message');
  // Keep separate drafts per tab so switching tabs doesn't wipe input.
  const [drafts, setDrafts] = useState<Record<AssessmentType, string>>({ message: '', link: '', token: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [saved, setSaved] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const toast = useToast();
  const navigate = useNavigate();

  const meta = ASSESSMENT_TYPES[type];
  const value = drafts[type];
  const canSubmit = value.trim().length > 0 && !loading;

  // Smoothly bring the result into view once it renders.
  useEffect(() => {
    if (result) {
      const t = window.setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
      return () => window.clearTimeout(t);
    }
  }, [result]);

  const changeType = (next: AssessmentType) => {
    setType(next);
    setError(null);
    setSearchParams({ type: next }, { replace: true });
  };

  const setValue = (text: string) => {
    setDrafts((d) => ({ ...d, [type]: text }));
    if (error) setError(null);
  };

  const runAssessment = async (event?: FormEvent) => {
    event?.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    setError(null);
    setResult(null);
    setSaved(false);
    try {
      const assessment = await analyze(type, value);
      setResult(assessment);
      // Auto-save every assessment to history.
      await historyService.saveAssessment(assessment);
    } catch (err) {
      setError(err instanceof AnalysisError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) runAssessment();
  };

  const handleSave = async () => {
    if (!result) return;
    await historyService.saveAssessment(result);
    setSaved(true);
    toast({ title: 'Saved to history', description: 'You can review this assessment any time in My History.' });
  };

  const handleNew = () => {
    setResult(null);
    setError(null);
    setSaved(false);
    setDrafts((d) => ({ ...d, [type]: '' }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => textareaRef.current?.focus(), 300);
  };

  const handleReport = () => {
    if (!result) return;
    navigate('/report', {
      state: { prefill: { type: REPORT_TYPE_FOR_ASSESSMENT[result.type], content: result.input } },
    });
  };

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Trust assessment"
        title="Assess Trust"
        description="Paste a suspicious message, website link or token contract address. We’ll analyse it for known fraud patterns and tell you what to do next."
      />

      <div className="container-page relative -mt-12 grid gap-6 pb-20 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          {/* Input card */}
          <form onSubmit={runAssessment} className="card p-6" aria-label="Trust assessment">
            <Tabs tabs={TABS} value={type} onChange={changeType} idPrefix="assess" label="Content type" fullWidth />

            <div
              role="tabpanel"
              id={`assess-panel-${type}`}
              aria-labelledby={`assess-tab-${type}`}
              className="mt-6"
            >
              <Textarea
                ref={textareaRef}
                key={type}
                label={meta.inputLabel}
                placeholder={meta.placeholder}
                rows={meta.rows}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={onKeyDown}
                error={error ?? undefined}
                spellCheck={type === 'message'}
                className={cn('text-[15px]', type !== 'message' && 'font-mono text-sm')}
                maxLength={2000}
              />

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-500">Try a sample:</span>
                {meta.samples.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => setValue(s.value)}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-2 text-xs text-slate-500">
                <Lock className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                We never share your data. Assessment is private.
              </p>
              <Button
                type="submit"
                size="lg"
                disabled={!canSubmit}
                loading={loading}
                loadingText="Analyzing..."
                leftIcon={<ScanSearch className="h-5 w-5" aria-hidden="true" />}
                className="w-full sm:w-auto"
              >
                Run Trust Assessment
              </Button>
            </div>
          </form>

          {/* Result area */}
          <div ref={resultRef} className="scroll-mt-24" aria-live="polite">
            <AnimatePresence mode="wait">
              {loading && <AnalyzingPanel key="loading" type={type} />}
              {!loading && result && (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                >
                  <AssessmentResultCard
                    result={result}
                    actions={
                      <>
                        <Button
                          variant="primary"
                          onClick={handleSave}
                          leftIcon={saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                        >
                          {saved ? 'Saved to History' : 'Save to History'}
                        </Button>
                        <Button variant="secondary" onClick={handleNew} leftIcon={<RotateCcw className="h-4 w-4" />}>
                          New Assessment
                        </Button>
                        <Button
                          variant={result.riskLevel === 'high' ? 'danger' : 'ghost'}
                          onClick={handleReport}
                          leftIcon={<Flag className="h-4 w-4" />}
                          className="sm:ml-auto"
                        >
                          Report This
                        </Button>
                      </>
                    }
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Side panel */}
        <aside className="min-w-0 space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <ShieldCheck className="h-5 w-5 text-teal-600" aria-hidden="true" />
              What we check
            </h2>
            <AnimatePresence mode="wait">
              <motion.ul
                key={type}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="mt-4 space-y-3"
              >
                {meta.checks.map((c) => (
                  <li key={c} className="flex items-start gap-2.5 text-sm text-slate-600">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" aria-hidden="true" />
                    {c}
                  </li>
                ))}
              </motion.ul>
            </AnimatePresence>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-amber-900">
              <AlertCircle className="h-5 w-5 text-amber-600" aria-hidden="true" />
              Golden rule
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-amber-900/80">
              No legitimate bank, telco or government agency will ever ask for your OTP, PIN or BVN by SMS, WhatsApp or
              phone call.
            </p>
          </div>
        </aside>
      </div>
    </PageTransition>
  );
}

/* ---------------------------------------------------------------------------- */

const ANALYSIS_STEPS: Record<AssessmentType, string[]> = {
  message: ['Parsing message content', 'Scanning for credential requests', 'Detecting pressure & reward tactics', 'Scoring risk'],
  link: ['Resolving domain', 'Checking verified registry', 'Detecting look-alike patterns', 'Scoring risk'],
  token: ['Fetching contract metadata', 'Checking liquidity & ownership', 'Simulating buy / sell', 'Scoring risk'],
};

/** Progress checklist shown during the simulated analysis. */
function AnalyzingPanel({ type }: { type: AssessmentType }) {
  const steps = ANALYSIS_STEPS[type];
  const [active, setActive] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(
      () => setActive((i) => Math.min(i + 1, steps.length - 1)),
      ANALYSIS_LATENCY_MS / steps.length,
    );
    return () => window.clearInterval(interval);
  }, [steps.length]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="card overflow-hidden"
      role="status"
      aria-label="Analyzing content"
    >
      <div className="flex items-center gap-3 border-b border-slate-100 bg-gradient-to-r from-teal-50 to-white px-6 py-5">
        <LoadingSpinner className="text-teal-600" />
        <div>
          <p className="text-sm font-semibold text-slate-900">Analyzing…</p>
          <p className="text-xs text-slate-500">Running TrustLayer fraud heuristics</p>
        </div>
      </div>
      <div className="grid gap-6 p-6 md:grid-cols-[200px_1fr]">
        <Skeleton className="mx-auto h-[156px] w-[156px] rounded-full" />
        <ul className="space-y-3">
          {steps.map((step, i) => (
            <li key={step} className="flex items-center gap-3 text-sm">
              {i < active ? (
                <CheckCircle2 className="h-5 w-5 text-teal-600" aria-hidden="true" />
              ) : i === active ? (
                <LoadingSpinner size="sm" className="m-0.5 text-teal-600" />
              ) : (
                <span className="m-0.5 h-4 w-4 rounded-full border-2 border-slate-200" aria-hidden="true" />
              )}
              <span className={cn(i <= active ? 'text-slate-800' : 'text-slate-400')}>{step}</span>
            </li>
          ))}
          <li className="pt-2">
            <Skeleton className="h-16 w-full" />
          </li>
        </ul>
      </div>
    </motion.div>
  );
}
