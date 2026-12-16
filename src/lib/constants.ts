import {
  AlertTriangle,
  BadgeCheck,
  Coins,
  Globe,
  MessageSquareText,
  ShieldAlert,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import type { AssessmentType, ReportStatus, ReportType, RiskLevel } from '../types';

export const APP_NAME = 'TrustLayer Africa';

/** Score thresholds (inclusive lower bounds) used to classify risk. */
export const RISK_THRESHOLDS = { high: 70, medium: 40, low: 15 } as const;

export function riskLevelFromScore(score: number): RiskLevel {
  if (score >= RISK_THRESHOLDS.high) return 'high';
  if (score >= RISK_THRESHOLDS.medium) return 'medium';
  if (score >= RISK_THRESHOLDS.low) return 'low';
  return 'safe';
}

interface RiskMeta {
  label: string;
  /** Hex colour, used for SVG strokes (gauge ring). */
  hex: string;
  Icon: LucideIcon;
  badge: string;
  dot: string;
  banner: string;
  iconWrap: string;
  callout: string;
  calloutIcon: string;
}

/**
 * Visual tokens per risk level. Class strings are written out in full so
 * Tailwind's JIT compiler can detect them.
 */
export const RISK_META: Record<RiskLevel, RiskMeta> = {
  high: {
    label: 'High Risk',
    hex: '#DC2626',
    Icon: ShieldAlert,
    badge: 'bg-red-50 text-red-700 ring-red-600/20',
    dot: 'bg-risk-high',
    banner: 'bg-gradient-to-r from-red-50 via-red-50/60 to-white border-red-100',
    iconWrap: 'bg-risk-high text-white shadow-sm shadow-red-600/30',
    callout: 'bg-red-50 border-red-200 text-red-900',
    calloutIcon: 'text-risk-high',
  },
  medium: {
    label: 'Medium Risk',
    hex: '#F59E0B',
    Icon: AlertTriangle,
    badge: 'bg-amber-50 text-amber-800 ring-amber-600/25',
    dot: 'bg-risk-medium',
    banner: 'bg-gradient-to-r from-amber-50 via-amber-50/60 to-white border-amber-100',
    iconWrap: 'bg-risk-medium text-white shadow-sm shadow-amber-500/30',
    callout: 'bg-amber-50 border-amber-200 text-amber-900',
    calloutIcon: 'text-amber-600',
  },
  low: {
    label: 'Low Risk',
    hex: '#16A34A',
    Icon: ShieldCheck,
    badge: 'bg-green-50 text-green-700 ring-green-600/20',
    dot: 'bg-risk-low',
    banner: 'bg-gradient-to-r from-green-50 via-green-50/60 to-white border-green-100',
    iconWrap: 'bg-risk-low text-white shadow-sm shadow-green-600/30',
    callout: 'bg-teal-50 border-teal-200 text-teal-900',
    calloutIcon: 'text-teal-600',
  },
  safe: {
    label: 'Safe',
    hex: '#059669',
    Icon: BadgeCheck,
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    dot: 'bg-risk-safe',
    banner: 'bg-gradient-to-r from-emerald-50 via-emerald-50/60 to-white border-emerald-100',
    iconWrap: 'bg-risk-safe text-white shadow-sm shadow-emerald-600/30',
    callout: 'bg-teal-50 border-teal-200 text-teal-900',
    calloutIcon: 'text-teal-600',
  },
};

export interface Sample {
  label: string;
  value: string;
}

interface AssessmentTypeMeta {
  label: string;
  shortLabel: string;
  Icon: LucideIcon;
  placeholder: string;
  inputLabel: string;
  rows: number;
  samples: Sample[];
  checks: string[];
}

/** The seeded demo message — must score exactly 92/100 (see services/analyze.ts). */
export const SAMPLE_SCAM_MESSAGE =
  'Congratulations! You have won ₦500,000. Send your bank details and OTP to claim your prize.';

export const SAMPLE_LEGIT_TOKEN = '0x8f3a21c9d4e7b6058a1f2c3d4e5b6a7980c1d2e0';
export const SAMPLE_SCAM_TOKEN = '0x5c9e7a2b4d6f8013a5c7e9b1d3f5a7c9e2b4d6fe';

export const ASSESSMENT_TYPES: Record<AssessmentType, AssessmentTypeMeta> = {
  message: {
    label: 'Message',
    shortLabel: 'SMS / WhatsApp',
    Icon: MessageSquareText,
    inputLabel: 'Paste the suspicious SMS or WhatsApp message',
    placeholder:
      'e.g. "Your account has been suspended. Click the link below and enter your BVN to reactivate…"',
    rows: 6,
    samples: [
      { label: 'Prize scam', value: SAMPLE_SCAM_MESSAGE },
      {
        label: 'Delivery fee',
        value:
          'DHL Nigeria: Your parcel is on hold. Pay the ₦1,500 delivery fee within 24 hours at bit.ly/dhl-ng-parcel or it will be returned.',
      },
      {
        label: 'Everyday message',
        value: "Hi Mum, I'll be home by 7pm. Please save some jollof rice for me 😊",
      },
    ],
    checks: [
      'Requests for OTPs, PINs, BVN or bank details',
      'Unexpected prizes, lotteries and giveaways',
      'Urgency and fear tactics',
      'Upfront fees and money requests',
      'Impersonation of banks, telcos and agencies',
      'Suspicious or shortened links',
    ],
  },
  link: {
    label: 'Website / Link',
    shortLabel: 'Website / Link',
    Icon: Globe,
    inputLabel: 'Paste the website address or link',
    placeholder: 'e.g. https://gtbank-verify-account.xyz/login',
    rows: 3,
    samples: [
      { label: 'Phishing site', value: 'http://gtbank-secure-verify.xyz/login' },
      { label: 'Short link', value: 'https://bit.ly/claim-free-airtime' },
      { label: 'Official site', value: 'https://www.jumia.com.ng' },
    ],
    checks: [
      'Look-alike domains imitating banks & brands',
      'High-risk domain extensions (.xyz, .top …)',
      'Link shorteners hiding the destination',
      'Missing HTTPS encryption',
      'Raw IP addresses and punycode tricks',
      'Phishing keywords (verify, login, claim)',
    ],
  },
  token: {
    label: 'Token Contract Address',
    shortLabel: 'Crypto token',
    Icon: Coins,
    inputLabel: 'Paste the token contract address (EVM or Solana)',
    placeholder: 'e.g. 0x8f3a21c9d4e7b6058a1f2c3d4e5b6a7980c1d2e0',
    rows: 3,
    samples: [
      { label: 'Legit token', value: SAMPLE_LEGIT_TOKEN },
      { label: 'Scam token', value: SAMPLE_SCAM_TOKEN },
    ],
    checks: [
      'Contract source verification',
      'Liquidity lock status',
      'Hidden mint functions',
      'Owner privileges',
      'Holder concentration',
      'Honeypot & sell-tax simulation',
    ],
  },
};

export const REPORT_TYPES: ReportType[] = [
  'SMS scam',
  'WhatsApp scam',
  'Phishing link',
  'Fraudulent business',
  'Fake crypto token',
  'Other',
];

/** Maps an assessment type to the most likely report category ("Report This"). */
export const REPORT_TYPE_FOR_ASSESSMENT: Record<AssessmentType, ReportType> = {
  message: 'SMS scam',
  link: 'Phishing link',
  token: 'Fake crypto token',
};

export const REPORT_STATUS_STYLES: Record<ReportStatus, string> = {
  Submitted: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  'Under review': 'bg-amber-50 text-amber-800 ring-amber-600/25',
  Resolved: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
};
