/**
 * Persists assessments and reports in localStorage.
 *
 * All functions are async to match the shape of a future REST API
 * (e.g. GET /me/assessments, POST /me/reports). Swap the storage calls for
 * `fetch` and the UI keeps working unchanged.
 */
import { buildSeedAssessments, buildSeedReports } from '../data/seed';
import { delay } from '../lib/utils';
import type { AssessmentResult, FraudReport } from '../types';

const KEYS = {
  assessments: 'trustlayer:assessments:v1',
  reports: 'trustlayer:reports:v1',
  seeded: 'trustlayer:seeded:v1',
} as const;

/** Small read latency so loading skeletons are visible, as with a real API. */
const READ_LATENCY_MS = 350;
const MAX_ITEMS = 100;

function read<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function write<T>(key: string, items: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(items.slice(0, MAX_ITEMS)));
  } catch {
    // Storage full or blocked (private mode) — history simply won't persist.
  }
}

/** Seeds demo data exactly once per browser. */
function ensureSeeded(): void {
  try {
    if (localStorage.getItem(KEYS.seeded)) return;
    write(KEYS.assessments, buildSeedAssessments());
    write(KEYS.reports, buildSeedReports());
    localStorage.setItem(KEYS.seeded, '1');
  } catch {
    // ignore
  }
}

const newestFirst = <T extends { createdAt: string }>(a: T, b: T) =>
  new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();

export const historyService = {
  async getAssessments(): Promise<AssessmentResult[]> {
    ensureSeeded();
    await delay(READ_LATENCY_MS);
    return read<AssessmentResult>(KEYS.assessments).sort(newestFirst);
  },

  /** Inserts or updates (by id) — safe to call more than once for the same result. */
  async saveAssessment(result: AssessmentResult): Promise<void> {
    ensureSeeded();
    const items = read<AssessmentResult>(KEYS.assessments).filter((a) => a.id !== result.id);
    write(KEYS.assessments, [result, ...items]);
  },

  async getReports(): Promise<FraudReport[]> {
    ensureSeeded();
    await delay(READ_LATENCY_MS);
    return read<FraudReport>(KEYS.reports).sort(newestFirst);
  },

  async saveReport(report: FraudReport): Promise<void> {
    ensureSeeded();
    const items = read<FraudReport>(KEYS.reports).filter((r) => r.id !== report.id);
    write(KEYS.reports, [report, ...items]);
  },

  /** Clears everything and restores the demo seed data. */
  async resetDemoData(): Promise<void> {
    localStorage.removeItem(KEYS.seeded);
    localStorage.removeItem(KEYS.assessments);
    localStorage.removeItem(KEYS.reports);
    ensureSeeded();
  },
};
