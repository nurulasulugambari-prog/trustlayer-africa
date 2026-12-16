/**
 * Mock trust-assessment engine.
 *
 * Everything here runs client-side and is fully deterministic: the same input
 * always yields the same score. The public async functions (`analyzeMessage`,
 * `analyzeLink`, `analyzeToken`) simulate network latency so the UI behaves as
 * it will once a real API is plugged in — replace their bodies with `fetch`
 * calls and keep the return type.
 *
 * Scoring model (messages and links)
 * ----------------------------------
 * Each heuristic rule that matches contributes its `weight` to the score.
 * The total is capped at 98. Inputs with no matches get a small baseline score
 * derived from a hash of the input (so results look natural, not identical).
 *
 *   score >= 70 → High Risk   ·   >= 40 → Medium   ·   >= 15 → Low   ·   else Safe
 *
 * The reference demo message
 *   "Congratulations! You have won ₦500,000. Send your bank details and OTP to claim your prize."
 * matches exactly four rules — banking (30) + OTP (30) + reward (20) + urgency (12) = 92.
 * Change those weights and that demo will no longer score 92/100.
 */

import { riskLevelFromScore } from '../lib/constants';
import { clamp, createId, delay, hashString } from '../lib/utils';
import type {
  AssessmentResult,
  AssessmentType,
  MetaItem,
  Reason,
  RiskLevel,
  TokenCheck,
  TokenVerdict,
} from '../types';

/** Simulated round-trip time for an analysis request. */
export const ANALYSIS_LATENCY_MS = 1500;

const MAX_SCORE = 98;

/** Thrown when input cannot be analysed (e.g. malformed contract address). */
export class AnalysisError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AnalysisError';
  }
}

interface Rule {
  id: string;
  test: (text: string) => boolean;
  weight: number;
  severity: 'high' | 'medium';
  reason: string;
}

const regexRule = (
  id: string,
  pattern: RegExp,
  weight: number,
  severity: Rule['severity'],
  reason: string,
): Rule => ({ id, test: (t) => pattern.test(t), weight, severity, reason });

const STATUS_LINES: Record<RiskLevel, string> = {
  high: 'Suspicious activity detected',
  medium: 'Some warning signs detected',
  low: 'Minor concerns — proceed with caution',
  safe: 'No major red flags found',
};

function buildResult(
  type: AssessmentType,
  input: string,
  score: number,
  reasons: Reason[],
  recommendation: string,
  extra: Partial<AssessmentResult> = {},
): AssessmentResult {
  const riskLevel = riskLevelFromScore(score);
  return {
    id: createId(),
    type,
    input,
    score,
    riskLevel,
    reasons,
    recommendation,
    statusLine: STATUS_LINES[riskLevel],
    createdAt: new Date().toISOString(),
    ...extra,
  };
}

/* ------------------------------------------------------------------------ */
/* Messages (SMS / WhatsApp)                                                */
/* ------------------------------------------------------------------------ */

/** Order matters: reasons are listed in this order in the result. */
const MESSAGE_RULES: Rule[] = [
  regexRule(
    'banking',
    /\b(bank (details|account|info(rmation)?|login)|account (number|details)|bvn|(atm|card|your) pin|card (number|details)|cvv)\b/i,
    30,
    'high',
    'Requests sensitive banking information',
  ),
  regexRule(
    'otp',
    /\b(otp|one[- ]time (password|pin|code)|verification code|\d[- ]digit code)\b/i,
    30,
    'high',
    'Requests a one-time password (OTP)',
  ),
  regexRule(
    'reward',
    /(congratulations|congrats|you (have |'ve )?won|\bwinner\b|lottery|jackpot|\bprize\b|cash reward|free (money|airtime|data|gift)|giveaway)/i,
    20,
    'medium',
    'Promises an unexpected cash reward',
  ),
  regexRule(
    'urgency',
    /\b(urgent(ly)?|immediately|right now|act (now|fast)|asap|within \d+ ?(hours?|hrs?|minutes?|mins?)|expires? (today|soon|in)|last chance|final (notice|warning)|to claim|claim (your|it|now))\b/i,
    12,
    'medium',
    'Uses urgency to encourage immediate action',
  ),
  regexRule(
    'threat',
    /\b(account (has been |will be |is )?(suspended|blocked|restricted|deactivated|closed)|sim (will be |has been )?(blocked|deactivated|barred)|(bvn|nin) (update|linkage|verification))\b/i,
    20,
    'high',
    'Threatens account suspension to create fear',
  ),
  regexRule(
    'payment',
    /\b(send (me )?money|transfer (the )?(fee|amount|money)|(processing|clearance|registration|delivery|activation) fee|pay (a |the )?fee|recharge card|airtime pin)\b/i,
    18,
    'high',
    'Asks you to pay a fee or send money upfront',
  ),
  regexRule(
    'investment',
    /\b(double your (money|investment)|guaranteed (returns?|profit)|\d+% (daily|weekly|monthly)|investment (plan|opportunity)|forex|binary option|ponzi)\b/i,
    22,
    'high',
    'Promises unrealistic investment returns',
  ),
  regexRule(
    'link',
    /(https?:\/\/|www\.|bit\.ly|tinyurl|wa\.me\/|cutt\.ly|\.xyz\b|\.top\b|\.click\b)/i,
    15,
    'medium',
    'Contains a link to an unverified website',
  ),
  regexRule(
    'impersonation',
    /\b(cbn|central bank|efcc|customer care|mtn|airtel|glo|safaricom|m-?pesa|gtbank|first ?bank|zenith|access bank|uba|opay|palmpay|moniepoint|kuda)\b/i,
    10,
    'medium',
    'Claims to be from a bank, telco or government agency',
  ),
  regexRule(
    'job',
    /\b(work from home|earn \S+ (daily|weekly)|no experience (needed|required)|job offer)\b/i,
    12,
    'medium',
    'Unsolicited job or income offer',
  ),
  regexRule(
    'secrecy',
    /\b(don'?t tell|keep (this|it) (secret|confidential)|do not tell)\b/i,
    10,
    'medium',
    'Asks you to keep the conversation secret',
  ),
  {
    id: 'formatting',
    // Three or more "!" or three or more SHOUTED words.
    test: (t) => (t.match(/!/g)?.length ?? 0) >= 3 || (t.match(/\b[A-Z]{4,}\b/g)?.length ?? 0) >= 3,
    weight: 6,
    severity: 'medium',
    reason: 'Uses aggressive formatting (capital letters or exclamation marks)',
  },
];

const MESSAGE_CLEAN_CHECKS: Reason[] = [
  { text: 'No requests for OTPs, PINs or bank details', severity: 'ok' },
  { text: 'No suspicious links or payment requests', severity: 'ok' },
  { text: 'No urgency or pressure language', severity: 'ok' },
];

function messageRecommendation(level: RiskLevel, flags: Set<string>): string {
  if (level === 'high') {
    if (flags.has('otp') || flags.has('banking')) {
      return 'Do not share your OTP or banking details. Verify the offer through an official channel.';
    }
    if (flags.has('investment')) {
      return 'Do not send money. Legitimate investments never guarantee returns — check the regulator’s register before investing.';
    }
    return 'Do not respond, click any links or send money. Block the sender and report this message.';
  }
  if (level === 'medium') {
    return 'Be cautious. Do not click links or make payments until you verify the sender through an official channel.';
  }
  if (level === 'low') {
    return 'Looks mostly fine, but stay alert. Never share passwords, PINs or OTPs over SMS or WhatsApp.';
  }
  return 'No action needed. As always, never share your OTP, PIN or passwords with anyone.';
}

/** Synchronous core — exported for seeding and testing. */
export function computeMessageAssessment(text: string): AssessmentResult {
  const input = text.trim();
  const matched = MESSAGE_RULES.filter((rule) => rule.test(input));
  const flags = new Set(matched.map((r) => r.id));

  const score = matched.length
    ? clamp(
        matched.reduce((sum, r) => sum + r.weight, 0),
        0,
        MAX_SCORE,
      )
    : 4 + (hashString(input) % 9); // 4–12 → Safe

  const level = riskLevelFromScore(score);
  const reasons: Reason[] = matched.length
    ? matched.map((r) => ({ text: r.reason, severity: r.severity }))
    : MESSAGE_CLEAN_CHECKS;

  return buildResult('message', input, score, reasons, messageRecommendation(level, flags));
}

/* ------------------------------------------------------------------------ */
/* Websites / links                                                          */
/* ------------------------------------------------------------------------ */

const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'is.gd', 'cutt.ly', 'rb.gy', 'shorturl.at', 'ow.ly', 'tiny.cc'];

const RISKY_TLDS = ['xyz', 'top', 'click', 'loan', 'win', 'gq', 'tk', 'ml', 'cf', 'ga', 'buzz', 'icu', 'rest', 'cam', 'monster', 'work'];

/** Brand keyword → official domains. A host containing the keyword but not on these domains is flagged. */
const BRANDS: Record<string, { name: string; domains: string[] }> = {
  gtbank: { name: 'GTBank', domains: ['gtbank.com'] },
  firstbank: { name: 'First Bank', domains: ['firstbanknigeria.com'] },
  zenith: { name: 'Zenith Bank', domains: ['zenithbank.com'] },
  accessbank: { name: 'Access Bank', domains: ['accessbankplc.com'] },
  uba: { name: 'UBA', domains: ['ubagroup.com'] },
  mtn: { name: 'MTN', domains: ['mtn.ng', 'mtn.com', 'mtn.co.za', 'mtn.com.gh'] },
  safaricom: { name: 'Safaricom', domains: ['safaricom.co.ke'] },
  mpesa: { name: 'M-Pesa', domains: ['safaricom.co.ke', 'vodacom.co.tz'] },
  opay: { name: 'OPay', domains: ['opayweb.com'] },
  palmpay: { name: 'PalmPay', domains: ['palmpay.com'] },
  kuda: { name: 'Kuda', domains: ['kuda.com'] },
  moniepoint: { name: 'Moniepoint', domains: ['moniepoint.com'] },
  binance: { name: 'Binance', domains: ['binance.com'] },
  paypal: { name: 'PayPal', domains: ['paypal.com'] },
  jumia: { name: 'Jumia', domains: ['jumia.com.ng', 'jumia.co.ke', 'jumia.com', 'jumia.com.gh'] },
  cbn: { name: 'Central Bank of Nigeria', domains: ['cbn.gov.ng'] },
  efcc: { name: 'EFCC', domains: ['efcc.gov.ng'] },
};

/** Mock "verified registry" of official domains. */
const TRUSTED_DOMAINS = [
  ...Object.values(BRANDS).flatMap((b) => b.domains),
  'google.com',
  'flutterwave.com',
  'paystack.com',
  'nimc.gov.ng',
  'firs.gov.ng',
  'kra.go.ke',
  'sars.gov.za',
  'who.int',
  'wikipedia.org',
];

const PHISHING_KEYWORDS = ['login', 'signin', 'verify', 'verification', 'secure', 'update', 'account', 'claim', 'bonus', 'free', 'giveaway', 'reward', 'airdrop', 'wallet', 'unlock', 'suspend'];

const matchesDomain = (host: string, domain: string) => host === domain || host.endsWith(`.${domain}`);

function linkRecommendation(level: RiskLevel): string {
  switch (level) {
    case 'high':
      return 'Do not open this link or enter any details. If you already did, change your passwords and contact your bank immediately.';
    case 'medium':
      return 'Avoid entering personal or payment details. Go to the organisation’s official website directly instead of using this link.';
    case 'low':
      return 'No major issues found, but this site isn’t in our verified registry. Double-check the address before logging in or paying.';
    default:
      return 'This appears to be an official website. Always confirm the address bar shows the exact domain before signing in.';
  }
}

export function computeLinkAssessment(rawInput: string): AssessmentResult {
  const input = rawInput.trim();
  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(input);

  let url: URL;
  try {
    url = new URL(hasScheme ? input : `http://${input}`);
    if (!url.hostname.includes('.') && !/^\d+\.\d+\.\d+\.\d+$/.test(url.hostname)) throw new Error('no tld');
  } catch {
    throw new AnalysisError('That doesn’t look like a valid web address. Try something like https://example.com');
  }

  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  const compactHost = host.replace(/[^a-z0-9]/g, '');
  const tld = host.split('.').pop() ?? '';
  const haystack = `${host}${url.pathname}${url.search}`.toLowerCase();
  const hasUserInfo = url.username !== '' || /@/.test(input.replace(/^[a-z]+:\/\//i, '').split('/')[0]);
  const isPunycode = host.includes('xn--');
  const trusted = TRUSTED_DOMAINS.some((d) => matchesDomain(host, d));

  // Verified official domain — short-circuit to Safe.
  if (trusted && !hasUserInfo && !isPunycode) {
    const insecure = hasScheme && url.protocol === 'http:';
    const score = 3 + (hashString(input) % 6) + (insecure ? 8 : 0);
    const reasons: Reason[] = [
      { text: 'Domain matches a verified official website', severity: 'ok' },
      insecure
        ? { text: 'Connection is not secured with HTTPS', severity: 'medium' }
        : { text: 'Secure HTTPS connection', severity: 'ok' },
      { text: 'No look-alike characters or hidden redirects', severity: 'ok' },
    ];
    return buildResult('link', input, score, reasons, linkRecommendation(riskLevelFromScore(score)), {
      meta: [
        { label: 'Domain', value: host },
        { label: 'Registry', value: 'Verified' },
      ],
    });
  }

  const rules: Rule[] = [
    {
      id: 'insecure',
      test: () => hasScheme && url.protocol === 'http:',
      weight: 15,
      severity: 'medium',
      reason: 'Connection is not secured with HTTPS',
    },
    {
      id: 'userinfo',
      test: () => hasUserInfo,
      weight: 25,
      severity: 'high',
      reason: 'Hides the real destination using the “@” symbol',
    },
    {
      id: 'ip',
      test: () => /^\d{1,3}(\.\d{1,3}){3}$/.test(host),
      weight: 30,
      severity: 'high',
      reason: 'Uses a raw IP address instead of a domain name',
    },
    {
      id: 'punycode',
      test: () => isPunycode,
      weight: 25,
      severity: 'high',
      reason: 'Uses look-alike characters to mimic another website',
    },
    {
      id: 'shortener',
      test: () => SHORTENERS.some((s) => matchesDomain(host, s)),
      weight: 25,
      severity: 'medium',
      reason: 'Shortened link hides the final destination',
    },
    {
      id: 'tld',
      test: () => RISKY_TLDS.includes(tld),
      weight: 20,
      severity: 'high',
      reason: `Uses a domain extension (.${tld}) commonly associated with scams`,
    },
  ];

  const imitated = Object.entries(BRANDS).find(([key]) => compactHost.includes(key));
  if (imitated) {
    rules.push({
      id: 'brand',
      test: () => true,
      weight: 35,
      severity: 'high',
      reason: `Imitates ${imitated[1].name} but is not its official domain`,
    });
  }

  const keywords = PHISHING_KEYWORDS.filter((k) => haystack.includes(k));
  rules.push(
    {
      id: 'keywords',
      test: () => keywords.length > 0,
      weight: 15,
      severity: 'medium',
      reason: `Contains phishing-style keywords (${keywords.slice(0, 3).join(', ')})`,
    },
    {
      id: 'complex',
      test: () => (host.match(/-/g)?.length ?? 0) >= 2 || host.split('.').length >= 4,
      weight: 10,
      severity: 'medium',
      reason: 'Unusually complex domain structure',
    },
  );

  const matched = rules.filter((r) => r.test(input));
  const reasons: Reason[] = matched.map((r) => ({ text: r.reason, severity: r.severity }));

  let score: number;
  if (matched.length) {
    score = clamp(
      matched.reduce((sum, r) => sum + r.weight, 0),
      0,
      MAX_SCORE,
    );
  } else {
    // Unknown but unremarkable site: low risk, reputation unknown.
    score = 18 + (hashString(input) % 10);
    reasons.push(
      { text: 'Domain is not in our verified registry — reputation unknown', severity: 'medium' },
      { text: 'No look-alike characters or hidden redirects', severity: 'ok' },
    );
  }

  return buildResult('link', input, score, reasons, linkRecommendation(riskLevelFromScore(score)), {
    meta: [
      { label: 'Domain', value: host },
      { label: 'Registry', value: 'Not verified' },
    ],
  });
}

/* ------------------------------------------------------------------------ */
/* Token contracts                                                           */
/* ------------------------------------------------------------------------ */

/*
 * MOCK HEURISTIC — no blockchain is queried.
 *
 * The verdict is driven by the LAST character of the address so demos are
 * predictable:
 *
 *   EVM (0x + 40 hex):   last hex digit 0–3  → Profile A: Legit Token, all checks pass
 *                        last hex digit 4–7  → Profile B: Legit Token, concentrated holders
 *                        last hex digit 8–b  → Profile C: Suspected Scam (rug-pull setup)
 *                        last hex digit c–f  → Profile D: Suspected Scam (honeypot)
 *
 *   Solana (base58):     charCode(last char) % 16, then the same buckets.
 *
 * Scores, holder counts and liquidity figures are jittered with a hash of the
 * full address so different addresses in the same bucket still look distinct.
 */

const EVM_ADDRESS = /^0x[a-fA-F0-9]{40}$/;
const SOLANA_ADDRESS = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

type CheckId = 'verified' | 'liquidity' | 'mint' | 'ownership' | 'holders' | 'honeypot' | 'tax';
type Profile = 0 | 1 | 2 | 3;

/** Which checks pass for each profile. */
const PROFILE_CHECKS: Record<Profile, Record<CheckId, boolean>> = {
  0: { verified: true, liquidity: true, mint: true, ownership: true, holders: true, honeypot: true, tax: true },
  1: { verified: true, liquidity: true, mint: true, ownership: false, holders: false, honeypot: true, tax: true },
  2: { verified: false, liquidity: false, mint: false, ownership: false, holders: false, honeypot: true, tax: false },
  3: { verified: false, liquidity: false, mint: false, ownership: false, holders: false, honeypot: false, tax: false },
};

const CRITICAL_CHECKS: CheckId[] = ['liquidity', 'mint', 'honeypot'];

function tokenProfile(address: string): Profile {
  const last = address.slice(-1);
  const n = EVM_ADDRESS.test(address) ? parseInt(last, 16) : last.charCodeAt(0) % 16;
  return Math.floor(n / 4) as Profile;
}

export function computeTokenAssessment(rawInput: string): AssessmentResult {
  const address = rawInput.trim();
  const isEvm = EVM_ADDRESS.test(address);
  const isSolana = !isEvm && SOLANA_ADDRESS.test(address);

  if (!isEvm && !isSolana) {
    throw new AnalysisError(
      'Enter a valid contract address — an EVM address (0x followed by 40 hex characters) or a Solana mint address.',
    );
  }

  const profile = tokenProfile(address);
  const h = hashString(address.toLowerCase());
  const pass = PROFILE_CHECKS[profile];

  // Profile-specific figures, jittered by hash.
  const score = [6 + (h % 9), 28 + (h % 11), 62 + (h % 13), 91 + (h % 8)][profile];
  const top10 = [18 + (h % 12), 52 + (h % 12), 70 + (h % 15), 92 + (h % 7)][profile];
  const holders = [12_000 + (h % 48_000), 3_000 + (h % 6_000), 300 + (h % 1_200), 40 + (h % 260)][profile];
  const sellTax = [2, 3, 12, 35][profile];

  const checks: TokenCheck[] = [
    {
      id: 'verified',
      passed: pass.verified,
      label: pass.verified ? 'Contract verified' : 'Contract source not verified',
      detail: pass.verified
        ? 'Source code is published and matches the deployed bytecode.'
        : 'Source code is hidden, so the contract’s behaviour cannot be audited.',
    },
    {
      id: 'liquidity',
      passed: pass.liquidity,
      label: pass.liquidity ? 'Liquidity locked' : 'Liquidity not locked',
      detail: pass.liquidity
        ? 'Liquidity pool tokens are time-locked for 12+ months.'
        : 'Developers can withdraw the liquidity pool at any time (rug-pull risk).',
    },
    {
      id: 'mint',
      passed: pass.mint,
      label: pass.mint ? 'No mint function' : 'Mint function present',
      detail: pass.mint
        ? 'Total supply is fixed and cannot be inflated.'
        : 'The owner can create unlimited new tokens and dilute holders.',
    },
    {
      id: 'ownership',
      passed: pass.ownership,
      label: pass.ownership ? 'Ownership renounced' : 'Owner retains admin control',
      detail: pass.ownership
        ? 'No single wallet can change fees, pause trading or blacklist users.'
        : 'The deployer can still change fees, pause trading or blacklist wallets.',
    },
    {
      id: 'holders',
      passed: pass.holders,
      label: pass.holders ? 'Healthy holder distribution' : 'High holder concentration',
      detail: `Top 10 wallets hold ${top10}% of the supply.`,
    },
    {
      id: 'honeypot',
      passed: pass.honeypot,
      label: pass.honeypot ? 'No honeypot detected' : 'Honeypot detected',
      detail: pass.honeypot
        ? 'Simulated buy and sell transactions both succeeded.'
        : 'Simulated sell transactions fail — buyers cannot sell their tokens.',
    },
    {
      id: 'tax',
      passed: pass.tax,
      label: pass.tax ? 'Normal trading tax' : 'Excessive trading tax',
      detail: `Simulated sell tax: ${sellTax}%.`,
    },
  ];

  const failed = checks.filter((c) => !c.passed);
  const reasons: Reason[] = failed.length
    ? failed.map((c) => ({
        text: c.label,
        severity: CRITICAL_CHECKS.includes(c.id as CheckId) ? 'high' : 'medium',
      }))
    : checks.slice(0, 3).map((c) => ({ text: c.label, severity: 'ok' }));

  const verdict: TokenVerdict = profile <= 1 ? 'Legit Token' : 'Suspected Scam Token';

  const statusLine = [
    'No major red flags found',
    'Legitimate, with minor concentration risk',
    'Multiple red flags detected',
    'Scam behaviour detected',
  ][profile];

  const recommendation = [
    'Checks look healthy. Still, only invest what you can afford to lose and buy through reputable exchanges.',
    'Fundamentals look legitimate, but a few wallets hold most of the supply. Watch for large sell-offs and invest cautiously.',
    'Avoid this token. Unlocked liquidity and an active mint function let developers drain its value at any time.',
    'Do not buy this token. It shows honeypot behaviour — you will likely be unable to sell. Report it to warn others.',
  ][profile];

  const meta: MetaItem[] = [
    { label: 'Network', value: isEvm ? 'EVM (Ethereum / BNB Chain)' : 'Solana' },
    { label: 'Holders', value: holders.toLocaleString('en-US') },
    { label: 'Checks passed', value: `${checks.length - failed.length} / ${checks.length}` },
  ];

  return {
    ...buildResult('token', address, score, reasons, recommendation, { verdict, checks, meta }),
    statusLine,
  };
}

/* ------------------------------------------------------------------------ */
/* Public async API                                                          */
/* ------------------------------------------------------------------------ */

export async function analyzeMessage(text: string): Promise<AssessmentResult> {
  await delay(ANALYSIS_LATENCY_MS);
  return computeMessageAssessment(text);
}

export async function analyzeLink(url: string): Promise<AssessmentResult> {
  await delay(ANALYSIS_LATENCY_MS);
  return computeLinkAssessment(url);
}

export async function analyzeToken(address: string): Promise<AssessmentResult> {
  await delay(ANALYSIS_LATENCY_MS);
  return computeTokenAssessment(address);
}

/** Convenience dispatcher used by the Assess page. */
export function analyze(type: AssessmentType, input: string): Promise<AssessmentResult> {
  switch (type) {
    case 'message':
      return analyzeMessage(input);
    case 'link':
      return analyzeLink(input);
    case 'token':
      return analyzeToken(input);
  }
}
