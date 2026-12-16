import { useRef, type KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../lib/utils';

export interface TabItem<T extends string> {
  id: T;
  label: string;
  Icon?: LucideIcon;
  count?: number;
}

interface TabsProps<T extends string> {
  tabs: TabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  /** Prefix for tab/panel ids so panels can reference `${idPrefix}-panel-${id}`. */
  idPrefix: string;
  label: string;
  className?: string;
  fullWidth?: boolean;
}

/**
 * Accessible segmented tabs (WAI-ARIA tabs pattern):
 * arrow keys / Home / End move between tabs, only the active tab is in the tab order.
 */
export function Tabs<T extends string>({ tabs, value, onChange, idPrefix, label, className, fullWidth }: TabsProps<T>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number | null = null;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next === null) return;
    event.preventDefault();
    onChange(tabs[next].id);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        'inline-flex gap-1 rounded-xl bg-slate-100 p-1',
        fullWidth && 'flex w-full',
        className,
      )}
    >
      {tabs.map((tab, index) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              refs.current[index] = el;
            }}
            role="tab"
            type="button"
            id={`${idPrefix}-tab-${tab.id}`}
            aria-selected={active}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => onKeyDown(e, index)}
            className={cn(
              'relative flex min-w-0 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors sm:px-4',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500',
              fullWidth && 'flex-1 px-2 text-xs sm:text-sm',
              active ? 'text-navy-900' : 'text-slate-500 hover:text-slate-800',
            )}
          >
            {active && (
              <motion.span
                layoutId={`${idPrefix}-indicator`}
                className="absolute inset-0 rounded-lg bg-white shadow-sm ring-1 ring-slate-200/80"
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            {/* Full-width tabs stack icon over label on phones so long labels fit. */}
            <span className={cn('relative flex min-w-0 items-center gap-2', fullWidth && 'flex-col gap-1 sm:flex-row sm:gap-2')}>
              {tab.Icon && <tab.Icon className={cn('h-4 w-4 shrink-0', active && 'text-teal-600')} aria-hidden="true" />}
              <span className={cn(fullWidth ? 'text-center leading-tight' : 'truncate')}>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none',
                    active ? 'bg-teal-50 text-teal-700' : 'bg-slate-200 text-slate-600',
                  )}
                >
                  {tab.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
