import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="mt-auto bg-navy-900 text-slate-400">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            Trust infrastructure for African consumers. Check messages, links and crypto tokens before you act.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-xs text-slate-300 ring-1 ring-inset ring-white/10">
            <Lock className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
            Private by design — assessments stay on your device
          </p>
        </div>
        <nav aria-label="Product">
          <h2 className="text-sm font-semibold text-white">Product</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="hover:text-teal-400" to="/assess?type=message">Message analysis</Link></li>
            <li><Link className="hover:text-teal-400" to="/assess?type=link">Link verification</Link></li>
            <li><Link className="hover:text-teal-400" to="/assess?type=token">Token scanner</Link></li>
          </ul>
        </nav>
        <nav aria-label="Community">
          <h2 className="text-sm font-semibold text-white">Community</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="hover:text-teal-400" to="/report">Report fraud</Link></li>
            <li><Link className="hover:text-teal-400" to="/history">My history</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-5 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} TrustLayer Africa. All rights reserved.</p>
          <p>Demonstration prototype — scores and statistics are illustrative.</p>
        </div>
      </div>
    </footer>
  );
}
