import { AlertTriangle, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { Verdict } from '../lib/types';

const verdictConfig: Record<Verdict, { label: string; icon: typeof ShieldCheck; classes: string }> = {
  safe: {
    label: 'Safe',
    icon: ShieldCheck,
    classes: 'bg-emerald-950/60 text-emerald-300 border-emerald-800',
  },
  suspicious: {
    label: 'Suspicious',
    icon: AlertTriangle,
    classes: 'bg-amber-950/60 text-amber-300 border-amber-800',
  },
  malicious: {
    label: 'Malicious',
    icon: ShieldAlert,
    classes: 'bg-red-950/60 text-red-300 border-red-800',
  },
};

export function SeverityBadge({ verdict, size = 'md' }: { verdict: Verdict; size?: 'sm' | 'md' }) {
  const cfg = verdictConfig[verdict];
  const Icon = cfg.icon;
  const pad = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold uppercase tracking-wider ${pad} ${cfg.classes}`}
    >
      <Icon className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      {cfg.label}
    </span>
  );
}
