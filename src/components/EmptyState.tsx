import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  Icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      {/* Concentric rings as a lightweight illustration */}
      <div className="relative mb-6 grid h-28 w-28 place-items-center" aria-hidden="true">
        <span className="absolute inset-0 rounded-full bg-teal-50" />
        <span className="absolute inset-3 rounded-full bg-teal-100/70" />
        <span className="absolute inset-6 grid place-items-center rounded-full bg-white shadow-sm ring-1 ring-teal-100">
          <Icon className="h-7 w-7 text-teal-600" />
        </span>
      </div>
      <h3 className="text-lg font-semibold tracking-tight text-slate-900">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
