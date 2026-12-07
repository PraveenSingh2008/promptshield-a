import { RULES } from '../lib/detector';

const severityStyles: Record<string, string> = {
  critical: 'bg-red-950 text-red-300',
  high: 'bg-orange-950 text-orange-300',
  medium: 'bg-amber-950 text-amber-300',
  low: 'bg-slate-800 text-slate-300',
};

export function ThreatLibrary() {
  const categories = [...new Set(RULES.map((r) => r.category))];

  return (
    <div className="space-y-8">
      <p className="text-sm text-slate-400 leading-relaxed">
        PromptShield matches input against {RULES.length} detection rules across {categories.length} threat
        categories. Each rule is a signature pattern observed in real-world prompt-injection and jailbreak
        attempts against production LLM applications.
      </p>

      {categories.map((cat) => (
        <div key={cat}>
          <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-3">{cat}</h3>
          <ul className="space-y-2">
            {RULES.filter((r) => r.category === cat).map((r) => (
              <li
                key={r.id}
                className="flex items-start gap-3 rounded-lg border border-slate-800 bg-slate-900/50 p-3"
              >
                <span className="font-mono text-xs text-slate-500 mt-0.5">{r.id}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-300">{r.description}</p>
                </div>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0 ${
                    severityStyles[r.severity]
                  }`}
                >
                  {r.severity}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
