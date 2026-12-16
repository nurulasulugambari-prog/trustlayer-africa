/** Illustrative platform metrics shown on the home page (sample data). */

export const HOME_STATS = [
  { value: 12450, suffix: '+', label: 'Assessments run', description: 'Messages, links and tokens checked' },
  { value: 3200, suffix: '+', label: 'Scams flagged', description: 'High-risk content identified' },
  { value: 98, suffix: '%', label: 'User trust rating', description: 'From in-app feedback' },
  { value: 14, suffix: '', label: 'Countries covered', description: 'Across West, East & Southern Africa' },
] as const;

/** Monthly assessments vs. scams flagged (sample data). */
export const THREAT_TREND = [
  { month: 'Jan', assessments: 420, flagged: 118 },
  { month: 'Feb', assessments: 510, flagged: 141 },
  { month: 'Mar', assessments: 640, flagged: 176 },
  { month: 'Apr', assessments: 780, flagged: 205 },
  { month: 'May', assessments: 910, flagged: 238 },
  { month: 'Jun', assessments: 1040, flagged: 262 },
  { month: 'Jul', assessments: 1180, flagged: 301 },
  { month: 'Aug', assessments: 1320, flagged: 334 },
  { month: 'Sep', assessments: 1490, flagged: 372 },
  { month: 'Oct', assessments: 1660, flagged: 409 },
  { month: 'Nov', assessments: 1820, flagged: 441 },
  { month: 'Dec', assessments: 1680, flagged: 403 },
];

/** Share of flagged scams by category (sample data). */
export const SCAM_CATEGORIES = [
  { name: 'Fake prizes & lotteries', share: 31 },
  { name: 'Bank / OTP phishing', share: 27 },
  { name: 'Fake delivery fees', share: 16 },
  { name: 'Crypto & investment', share: 14 },
  { name: 'Job & loan offers', share: 12 },
];
