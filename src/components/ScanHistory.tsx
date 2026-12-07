import { ShieldAlert, ShieldCheck, Trash2 } from 'lucide-react';
import type { ScanRecord } from '../lib/types';
import { SeverityBadge } from './SeverityBadge';

interface Props {
  scans: ScanRecord[];
  loading: boolean;
  onDelete: (id: string) => void;
  onSelect: (scan: ScanRecord) => void;
}

export function ScanHistory({ scans, loading, onDelete, onSelect }: Props) {
  if (loading) {
    return <p className="text-sm text-slate-500 py-8 text-center">Loading scan history…</p>;
  }

  if (scans.length === 0) {
    return (
      <p className="text-sm text-slate-500 py-8 text-center">
        No scans yet. Run your first scan on the Scanner tab.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {scans.map((scan) => {
        const flag = scan.verdict === 'malicious' || scan.verdict === 'suspicious';
        return (
          <li
            key={scan.id}
            className="group flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-900/50 p-3 hover:border-slate-700 transition-colors"
          >
            <button
              onClick={() => onSelect(scan)}
              className="flex-1 text-left min-w-0 flex items-center gap-3"
            >
              {flag ? (
                <ShieldAlert
                  className={`h-5 w-5 shrink-0 ${
                    scan.verdict === 'malicious' ? 'text-red-400' : 'text-amber-400'
                  }`}
                />
              ) : (
                <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm text-slate-300 truncate">{scan.content}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {new Date(scan.created_at).toLocaleString()} · score {scan.risk_score} ·{' '}
                  {scan.findings.length} {scan.findings.length === 1 ? 'finding' : 'findings'}
                </p>
              </div>
              <SeverityBadge verdict={scan.verdict} size="sm" />
            </button>
            <button
              onClick={() => onDelete(scan.id)}
              className="p-2 rounded-md text-slate-500 hover:text-red-400 hover:bg-slate-800 transition-colors opacity-0 group-hover:opacity-100"
              aria-label="Delete scan"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
