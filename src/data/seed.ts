/**
 * Seed data written to localStorage on first load so the demo never starts
 * empty. Assessments are generated with the real mock engine so they stay
 * consistent with what the Assess page would produce.
 */
import { SAMPLE_SCAM_MESSAGE, SAMPLE_SCAM_TOKEN } from '../lib/constants';
import {
  computeLinkAssessment,
  computeMessageAssessment,
  computeTokenAssessment,
} from '../services/analyze';
import type { AssessmentResult, FraudReport } from '../types';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

const ago = (ms: number) => new Date(Date.now() - ms).toISOString();

export function buildSeedAssessments(): AssessmentResult[] {
  return [
    { ...computeMessageAssessment(SAMPLE_SCAM_MESSAGE), createdAt: ago(5 * HOUR) },
    {
      ...computeLinkAssessment('http://gtbank-secure-verify.xyz/login'),
      createdAt: ago(1 * DAY + 3 * HOUR),
    },
    {
      ...computeMessageAssessment(
        'Hello Ade, the team meeting has moved to 3pm on Thursday. See you at the office.',
      ),
      createdAt: ago(3 * DAY + 6 * HOUR),
    },
    { ...computeTokenAssessment(SAMPLE_SCAM_TOKEN), createdAt: ago(6 * DAY + 2 * HOUR) },
  ];
}

export function buildSeedReports(): FraudReport[] {
  const year = new Date().getFullYear();
  return [
    {
      id: 'seed-report-1',
      reference: `TRL-${year}-40817`,
      type: 'WhatsApp scam',
      content:
        'Someone using my pastor’s photo on WhatsApp asked me to send ₦50,000 for an “urgent church project” and said not to call him.',
      contact: '+234 813 555 0192',
      status: 'Under review',
      createdAt: ago(2 * DAY + 4 * HOUR),
    },
    {
      id: 'seed-report-2',
      reference: `TRL-${year}-38254`,
      type: 'Fake crypto token',
      content:
        'Telegram group promoting “AfriMoon” token promising 10x in a week. I bought some and the sell button always fails.',
      contact: '0x5c9e7a2b4d6f8013a5c7e9b1d3f5a7c9e2b4d6fe',
      status: 'Resolved',
      createdAt: ago(9 * DAY),
    },
  ];
}
