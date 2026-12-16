# TrustLayer Africa

Fraud detection and trust assessment demo for African users — check SMS/WhatsApp messages, links and crypto token contracts, report scams, and review your history.

Built with React, Vite, TypeScript, Tailwind CSS, React Router, Framer Motion, Recharts and Lucide icons. All data is mocked client-side (`src/services/`), structured so a real API can be plugged in later.

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:5173/trustlayer-africa/

## Deploy (GitHub Pages)

Pushing to `main` runs `.github/workflows/pages.yml`, which builds the app and publishes `dist/`.

One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions** (not "Deploy from a branch").

If the repository is renamed, update `base` in `vite.config.ts` to match.

## Demo notes

- The sample message *"Congratulations! You have won ₦500,000. Send your bank details and OTP to claim your prize."* scores **92/100, High Risk**.
- Token verdicts are driven by the last character of the address (see comments in `src/services/analyze.ts`): `0–7` → Legit Token, `8–f` → Suspected Scam Token.
- History is stored in `localStorage`; use **Reset demo data** on the History page to restore the seed entries.
