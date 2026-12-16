import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronRight, ClipboardList, Eye, FileWarning, Flag, RotateCcw, ScanSearch, ShieldAlert } from 'lucide-react';
import { AssessmentResultCard } from '../components/AssessmentResultCard';
import { Button, buttonClasses } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { Skeleton } from '../components/LoadingSpinner';
import { Modal } from '../components/Modal';
import { PageHeader, PageTransition } from '../components/Page';
import { RiskBadge } from '../components/RiskBadge';
import { Tabs, type TabItem } from '../components/Tabs';
import { useToast } from '../components/Toast';
import { ASSESSMENT_TYPES, REPORT_STATUS_STYLES } from '../lib/constants';
import { cn, formatDate, formatDateTime, formatRelative, truncate } from '../lib/utils';
import { historyService } from '../services/historyService';
import type { AssessmentResult, FraudReport } from '../types';

type HistoryTab = 'assessments' | 'reports';

export function HistoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab: HistoryTab = searchParams.get('tab') === 'reports' ? 'reports' : 'assessments';
  const [assessments, setAssessments] = useState<AssessmentResult[] | null>(null);
  const [reports, setReports] = useState<FraudReport[] | null>(null);
  const [selectedAssessment, setSelectedAssessment] = useState<AssessmentResult | null>(null);
  const [selectedReport, setSelectedReport] = useState<FraudReport | null>(null);
  const toast = useToast();

  const load = useCallback(() => {
    setAssessments(null);
    setReports(null);
    historyService.getAssessments().then(setAssessments);
    historyService.getReports().then(setReports);
  }, []);

  useEffect(load, [load]);

  const tabs: TabItem<HistoryTab>[] = [
    { id: 'assessments', label: 'Assessments', Icon: ScanSearch, count: assessments?.length },
    { id: 'reports', label: 'Reports', Icon: Flag, count: reports?.length },
  ];

  const summary = useMemo(
    () => ({
      total: assessments?.length ?? 0,
      flagged: assessments?.filter((a) => a.riskLevel === 'high' || a.riskLevel === 'medium').length ?? 0,
      reports: reports?.length ?? 0,
    }),
    [assessments, reports],
  );

  const resetDemo = async () => {
    await historyService.resetDemoData();
    load();
    toast({ title: 'Demo data restored', variant: 'info' });
  };

  const closeAssessment = useCallback(() => setSelectedAssessment(null), []);
  const closeReport = useCallback(() => setSelectedReport(null), []);

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Your activity"
        title="My History"
        description="Every assessment you run and report you file is saved privately on this device."
        actions={
          <Link to="/assess" className={buttonClasses('primary', 'md')}>
            <ScanSearch className="h-4 w-4" aria-hidden="true" />
            New assessment
          </Link>
        }
      />

      <div className="container-page relative -mt-12 space-y-6 pb-20">
        {/* Summary */}
        <div className="grid gap-4 sm:grid-cols-3">
          <SummaryTile label="Assessments run" value={summary.total} Icon={ClipboardList} loading={assessments === null} />
          <SummaryTile label="Threats flagged" value={summary.flagged} Icon={ShieldAlert} loading={assessments === null} tone="danger" />
          <SummaryTile label="Reports filed" value={summary.reports} Icon={Flag} loading={reports === null} />
        </div>

        <div className="card overflow-hidden">
          <div className="flex flex-col gap-4 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <Tabs
              tabs={tabs}
              value={tab}
              onChange={(next) => setSearchParams(next === 'reports' ? { tab: 'reports' } : {}, { replace: true })}
              idPrefix="history"
              label="History type"
            />
            <Button variant="ghost" size="sm" onClick={resetDemo} leftIcon={<RotateCcw className="h-4 w-4" />}>
              Reset demo data
            </Button>
          </div>

          <div role="tabpanel" id={`history-panel-${tab}`} aria-labelledby={`history-tab-${tab}`}>
            {tab === 'assessments' ? (
              <AssessmentsList items={assessments} onView={setSelectedAssessment} />
            ) : (
              <ReportsList items={reports} onView={setSelectedReport} />
            )}
          </div>
        </div>
      </div>

      {/* Detail modals */}
      <Modal
        open={!!selectedAssessment}
        onClose={closeAssessment}
        title="Assessment details"
        description={selectedAssessment ? `Run ${formatDateTime(selectedAssessment.createdAt)}` : undefined}
        size="xl"
      >
        {selectedAssessment && <AssessmentResultCard result={selectedAssessment} className="shadow-sm" />}
      </Modal>

      <Modal
        open={!!selectedReport}
        onClose={closeReport}
        title="Report details"
        description={selectedReport ? `Reference #${selectedReport.reference}` : undefined}
        size="lg"
      >
        {selectedReport && <ReportDetail report={selectedReport} />}
      </Modal>
    </PageTransition>
  );
}

/* ---------------------------------------------------------------------------- */

function SummaryTile({
  label,
  value,
  Icon,
  loading,
  tone = 'default',
}: {
  label: string;
  value: number;
  Icon: typeof Flag;
  loading: boolean;
  tone?: 'default' | 'danger';
}) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <span
        className={cn(
          'grid h-11 w-11 place-items-center rounded-xl',
          tone === 'danger' ? 'bg-red-50 text-risk-high' : 'bg-teal-50 text-teal-600',
        )}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div>
        {loading ? <Skeleton className="h-7 w-10" /> : <p className="text-2xl font-bold tabular-nums text-slate-900">{value}</p>}
        <p className="text-sm text-slate-500">{label}</p>
      </div>
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="divide-y divide-slate-100" aria-label="Loading history">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-6 py-4">
          <Skeleton className="h-9 w-9 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/5" />
            <Skeleton className="h-3 w-1/5" />
          </div>
          <Skeleton className="hidden h-6 w-24 rounded-full sm:block" />
          <Skeleton className="h-8 w-16 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

const rowMotion = (i: number) => ({
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: i * 0.04, duration: 0.25 },
});

const thClass = 'px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500';

function AssessmentsList({ items, onView }: { items: AssessmentResult[] | null; onView: (a: AssessmentResult) => void }) {
  if (items === null) return <TableSkeleton />;
  if (items.length === 0) {
    return (
      <EmptyState
        Icon={ScanSearch}
        title="No assessments yet"
        description="When you check a message, link or token, the result will appear here so you can refer back to it."
        action={
          <Link to="/assess" className={buttonClasses('primary', 'md')}>
            Start a Trust Assessment
          </Link>
        }
      />
    );
  }

  return (
    <>
      {/* Desktop table */}
      <table className="hidden w-full md:table">
        <thead className="bg-slate-50/80">
          <tr>
            <th scope="col" className={thClass}>Type</th>
            <th scope="col" className={thClass}>Content preview</th>
            <th scope="col" className={thClass}>Date</th>
            <th scope="col" className={thClass}>Risk level</th>
            <th scope="col" className={thClass}>Status</th>
            <th scope="col" className={cn(thClass, 'text-right')}>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((item, i) => {
            const meta = ASSESSMENT_TYPES[item.type];
            const flagged = item.riskLevel === 'high' || item.riskLevel === 'medium';
            return (
              <motion.tr key={item.id} {...rowMotion(i)} className="group transition-colors hover:bg-slate-50/70">
                <td className="whitespace-nowrap px-6 py-4">
                  <span className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-slate-600">
                      <meta.Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    {meta.shortLabel}
                  </span>
                </td>
                <td className="max-w-xs px-6 py-4 lg:max-w-md">
                  <p className={cn('truncate text-sm text-slate-600', item.type !== 'message' && 'font-mono text-[13px]')}>
                    {truncate(item.input, 80)}
                  </p>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">
                  <time dateTime={item.createdAt} title={formatDateTime(item.createdAt)}>
                    {formatRelative(item.createdAt)}
                  </time>
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  <span className="flex items-center gap-2">
                    <RiskBadge level={item.riskLevel} />
                    <span className="text-xs tabular-nums text-slate-400">{item.score}</span>
                  </span>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm">
                  <span className={cn('font-medium', flagged ? 'text-red-700' : 'text-emerald-700')}>
                    {flagged ? 'Flagged' : 'Cleared'}
                  </span>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-right">
                  <Button variant="secondary" size="sm" onClick={() => onView(item)} leftIcon={<Eye className="h-4 w-4" />}>
                    View<span className="sr-only"> assessment from {formatDate(item.createdAt)}</span>
                  </Button>
                </td>
              </motion.tr>
            );
          })}
        </tbody>
      </table>

      {/* Mobile cards */}
      <ul className="divide-y divide-slate-100 md:hidden">
        {items.map((item, i) => {
          const meta = ASSESSMENT_TYPES[item.type];
          return (
            <motion.li key={item.id} {...rowMotion(i)}>
              <button
                type="button"
                onClick={() => onView(item)}
                className="flex w-full items-center gap-3 px-4 py-4 text-left hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600">
                  <meta.Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800">{truncate(item.input, 60)}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <RiskBadge level={item.riskLevel} size="sm" />
                    <span className="text-xs text-slate-500">{formatRelative(item.createdAt)}</span>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-slate-300" aria-hidden="true" />
              </button>
            </motion.li>
          );
        })}
      </ul>
    </>
  );
}

function StatusPill({ status }: { status: FraudReport['status'] }) {
  return (
    <span className={cn('inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset', REPORT_STATUS_STYLES[status])}>
      {status}
    </span>
  );
}

function ReportsList({ items, onView }: { items: FraudReport[] | null; onView: (r: FraudReport) => void }) {
  if (items === null) return <TableSkeleton />;
  if (items.length === 0) {
    return (
      <EmptyState
        Icon={FileWarning}
        title="No reports filed"
        description="Spotted a scam? Reporting it helps us warn others. Your submitted reports will be listed here."
        action={
          <Link to="/report" className={buttonClasses('primary', 'md')}>
            Report Fraud
          </Link>
        }
      />
    );
  }

  return (
    <>
      <table className="hidden w-full md:table">
        <thead className="bg-slate-50/80">
          <tr>
            <th scope="col" className={thClass}>Reference</th>
            <th scope="col" className={thClass}>Type</th>
            <th scope="col" className={thClass}>Content preview</th>
            <th scope="col" className={thClass}>Date</th>
            <th scope="col" className={thClass}>Status</th>
            <th scope="col" className={cn(thClass, 'text-right')}>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((r, i) => (
            <motion.tr key={r.id} {...rowMotion(i)} className="transition-colors hover:bg-slate-50/70">
              <td className="whitespace-nowrap px-6 py-4 font-mono text-sm font-medium text-navy-800">#{r.reference}</td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">{r.type}</td>
              <td className="max-w-xs px-6 py-4 lg:max-w-sm">
                <p className="truncate text-sm text-slate-600">{truncate(r.content, 80)}</p>
              </td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">
                <time dateTime={r.createdAt} title={formatDateTime(r.createdAt)}>
                  {formatRelative(r.createdAt)}
                </time>
              </td>
              <td className="whitespace-nowrap px-6 py-4">
                <StatusPill status={r.status} />
              </td>
              <td className="whitespace-nowrap px-6 py-4 text-right">
                <Button variant="secondary" size="sm" onClick={() => onView(r)} leftIcon={<Eye className="h-4 w-4" />}>
                  View<span className="sr-only"> report {r.reference}</span>
                </Button>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>

      <ul className="divide-y divide-slate-100 md:hidden">
        {items.map((r, i) => (
          <motion.li key={r.id} {...rowMotion(i)}>
            <button
              type="button"
              onClick={() => onView(r)}
              className="flex w-full items-center gap-3 px-4 py-4 text-left hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600">
                <Flag className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-800">{r.type}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <StatusPill status={r.status} />
                  <span className="text-xs text-slate-500">{formatRelative(r.createdAt)}</span>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-slate-300" aria-hidden="true" />
            </button>
          </motion.li>
        ))}
      </ul>
    </>
  );
}

function ReportDetail({ report }: { report: FraudReport }) {
  const steps: FraudReport['status'][] = ['Submitted', 'Under review', 'Resolved'];
  const current = steps.indexOf(report.status);

  return (
    <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Report type</p>
          <p className="mt-0.5 text-base font-semibold text-slate-900">{report.type}</p>
        </div>
        <StatusPill status={report.status} />
      </div>

      {/* Status timeline */}
      <ol className="flex items-center gap-2" aria-label="Report progress">
        {steps.map((step, i) => (
          <li key={step} className="flex flex-1 flex-col gap-1.5">
            <span className={cn('h-1.5 rounded-full', i <= current ? 'bg-teal-500' : 'bg-slate-200')} />
            <span className={cn('text-xs', i <= current ? 'font-medium text-slate-700' : 'text-slate-400')}>{step}</span>
          </li>
        ))}
      </ol>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Description</p>
        <p className="mt-1 whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">{report.content}</p>
      </div>

      <dl className="grid gap-3 sm:grid-cols-2">
        <div className="min-w-0 rounded-lg bg-slate-50 px-4 py-3">
          <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Suspected contact</dt>
          <dd className="mt-0.5 break-all text-sm font-medium text-slate-800">{report.contact ?? '—'}</dd>
        </div>
        <div className="rounded-lg bg-slate-50 px-4 py-3">
          <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Submitted</dt>
          <dd className="mt-0.5 text-sm font-medium text-slate-800">{formatDateTime(report.createdAt)}</dd>
        </div>
      </dl>
    </div>
  );
}
