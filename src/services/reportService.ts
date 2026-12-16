/**
 * Fraud report submission (mocked). In production this would POST to
 * /reports and the server would issue the reference number.
 */
import { createId, delay } from '../lib/utils';
import type { FraudReport, ReportInput } from '../types';
import { historyService } from './historyService';

const SUBMIT_LATENCY_MS = 1200;

function generateReference(): string {
  const year = new Date().getFullYear();
  const serial = Math.floor(10_000 + Math.random() * 90_000);
  return `TRL-${year}-${serial}`;
}

export async function submitReport(input: ReportInput): Promise<FraudReport> {
  await delay(SUBMIT_LATENCY_MS);

  const report: FraudReport = {
    id: createId(),
    reference: generateReference(),
    type: input.type,
    content: input.content.trim(),
    contact: input.contact?.trim() || undefined,
    email: input.email?.trim() || undefined,
    status: 'Submitted',
    createdAt: new Date().toISOString(),
  };

  await historyService.saveReport(report);
  return report;
}
