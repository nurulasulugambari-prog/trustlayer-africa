import { RISK_META } from '../lib/constants';
import { cn } from '../lib/utils';
import type { RiskLevel } from '../types';

const sizes = {
  sm: 'px-2 py-0.5 text-xs gap-1.5',
  md: 'px-2.5 py-1 text-xs gap-1.5',
  lg: 'px-3.5 py-1.5 text-sm gap-2',
};

export function RiskBadge({ level, size = 'md', className }: { level: RiskLevel; size?: keyof typeof sizes; className?: string }) {
  const meta = RISK_META[level];
  return (
    <span
      className={cn('inline-flex items-center whitespace-nowrap rounded-full font-semibold ring-1 ring-inset', meta.badge, sizes[size], className)}
    >
      <span className={cn('rounded-full', meta.dot, size === 'lg' ? 'h-2 w-2' : 'h-1.5 w-1.5')} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
