/**
 * Shared domain types for TrustLayer Africa.
 * These mirror the shapes a real backend API would return, so the mock
 * services can be swapped for HTTP calls without touching the UI.
 */

export type RiskLevel = 'high' | 'medium' | 'low' | 'safe';

export type AssessmentType = 'message' | 'link' | 'token';

/** `ok` reasons are positive findings shown when content looks clean. */
export type ReasonSeverity = 'high' | 'medium' | 'ok';

export interface Reason {
  text: string;
  severity: ReasonSeverity;
}

/** A single on-chain check performed against a token contract. */
export interface TokenCheck {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

/** Small key/value facts displayed alongside a result (e.g. chain, holders). */
export interface MetaItem {
  label: string;
  value: string;
}

export type TokenVerdict = 'Legit Token' | 'Suspected Scam Token';

export interface AssessmentResult {
  id: string;
  type: AssessmentType;
  /** The raw content the user submitted. */
  input: string;
  /** 0 (safe) – 100 (certain fraud). */
  score: number;
  riskLevel: RiskLevel;
  reasons: Reason[];
  recommendation: string;
  statusLine: string;
  /** ISO timestamp. */
  createdAt: string;
  /** Token mode only. */
  verdict?: TokenVerdict;
  checks?: TokenCheck[];
  meta?: MetaItem[];
}

export type ReportType =
  | 'SMS scam'
  | 'WhatsApp scam'
  | 'Phishing link'
  | 'Fraudulent business'
  | 'Fake crypto token'
  | 'Other';

export type ReportStatus = 'Submitted' | 'Under review' | 'Resolved';

export interface ReportInput {
  type: ReportType;
  content: string;
  contact?: string;
  email?: string;
}

export interface FraudReport extends ReportInput {
  id: string;
  /** Human-friendly reference, e.g. TRL-2026-48213. */
  reference: string;
  status: ReportStatus;
  createdAt: string;
}
