import { ShieldCheck, ShieldAlert, AlertTriangle, Bug, Crosshair } from 'lucide-react';
import type { ScanResult } from '../lib/types';
import { SeverityBadge } from './SeverityBadge';

function scoreColor(score: number) {
  if (score >= 60) return 'text-red-400';
  if (score >= 25) return 'text-amber-400';
  return 'text-emerald-400';
}

function barColor(score: number) {
  if (score >= 60) return 'bg-red-500';
  if (score >= 25) return 'bg-amber-500';
  return 'bg-emerald-500';
}

function categoryIcon(category: string) {
  if (category === 'Data Exfiltration') return ShieldAlert;
  if (category === 'Obfuscation') return Bug;
  return Crosshair;
}

export function ScanReport({ content, result }: { content: string; result: ScanResult }) {
  const { verdict, riskScore, findings } = result;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div className="flex items-center gap-3">
          <SeverityBadge verdict={verdict} />
          <span className="text-sm text-slate-400">
            {findings.length} {findings.length === 1 ? 'finding' : 'findings'}
          </span>
        </div>
        <div className="flex items-center gap-3 min-w-[200px]">
          <span className="text-xs uppercase tracking-wider text-slate-500">Risk score</span>
          <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${barColor(riskScore)}`}
              style={{ width: `${riskScore}%` }}
            />
          </div>
          <span className={`text-lg font-bold tabular-nums ${scoreColor(riskScore)}`}>{riskScore}</span>
        </div>
      </div>

      <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
        <p className="text-xs uppercase tracking-wider text-slate-500 mb-2">Scanned input</p>
        <p className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed max-h-40 overflow-y-auto">
          {content}
        </p>
      </div>

      {findings.length === 0 ? (
        <div className="flex items-start gap-3 rounded-lg border border-emerald-900 bg-emerald-950/40 p-4">
          <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-emerald-300">No injection patterns detected</p>
            <p className="text-sm text-slate-400 mt-1">
              This input does not match any known prompt-injection or jailbreak signatures in the detection
              library.
            </p>
          </div>
        </div>
      ) : (
        <ul className="space-y-3">
          {findings.map((f, i) => {
            const Icon = categoryIcon(f.category);
            return (
              <li
                key={`${f.ruleId}-${i}`}
                className="rounded-lg border border-slate-800 bg-slate-900/50 p-4 hover:border-slate-700 transition-colors"
              >
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Icon className="h-4 w-4 text-slate-400" />
                  <span className="font-mono text-xs text-slate-400">{f.ruleId}</span>
                  <span className="text-sm font-semibold text-slate-200">{f.category}</span>
                  <span
                    className={`ml-auto text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      f.severity === 'critical'
                        ? 'bg-red-950 text-red-300'
                        : f.severity === 'high'
                          ? 'bg-orange-950 text-orange-300'
                          : f.severity === 'medium'
                            ? 'bg-amber-950 text-amber-300'
                            : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {f.severity}
                  </span>
                </div>
                <p className="text-sm text-slate-400">{f.description}</p>
                {f.excerpt && (
                  <p className="mt-2 font-mono text-xs text-slate-300 bg-slate-950 border border-slate-800 rounded px-2 py-1.5 break-words">
                    …{f.excerpt}…
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {verdict === 'malicious' && (
        <div className="flex items-start gap-3 rounded-lg border border-red-900 bg-red-950/40 p-4">
          <AlertTriangle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
          <p className="text-sm text-red-200">
            Block this input before it reaches your model. High-confidence injection patterns were matched.
          </p>
        </div>
      )}
    </div>
  );
}
