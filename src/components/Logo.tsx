import { ShieldCheck } from 'lucide-react';
import { cn } from '../lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-teal-500/15 ring-1 ring-inset ring-teal-400/30">
        <ShieldCheck className="h-5 w-5 text-teal-400" aria-hidden="true" />
      </span>
      <span className="text-[17px] font-semibold tracking-tight text-white">
        TrustLayer <span className="text-teal-400">Africa</span>
      </span>
    </span>
  );
}
