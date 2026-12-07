import { useEffect, useMemo, useState } from 'react';
import { Scan, Library, History, ShieldHalf, Loader2, Play, Sparkles } from 'lucide-react';
import { scanContent } from './lib/detector';
import { SAMPLES } from './lib/samples';
import type { ScanRecord, ScanResult } from './lib/types';
import { supabase } from './lib/supabase';
import { ScanReport } from './components/ScanReport';
import { ThreatLibrary } from './components/ThreatLibrary';
import { ScanHistory } from './components/ScanHistory';

type Tab = 'scan' | 'library' | 'history';

export default function App() {
  const [tab, setTab] = useState<Tab>('scan');
  const [input, setInput] = useState('');
  const [result, setResult] = useState<ScanResult | null>(null);
  const [scannedText, setScannedText] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const stats = useMemo(() => {
    const malicious = scans.filter((s) => s.verdict === 'malicious').length;
    const suspicious = scans.filter((s) => s.verdict === 'suspicious').length;
    return { total: scans.length, malicious, suspicious, safe: scans.length - malicious - suspicious };
  }, [scans]);

  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {
    const { data, error } = await supabase
      .from('scans')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (!error && data) setScans(data as ScanRecord[]);
    setHistoryLoading(false);
  }

  async function runScan() {
    const content = input.trim();
    if (!content) return;
    setScanning(true);
    const scanResult = scanContent(content);
    setResult(scanResult);
    setScannedText(content);

    const { data, error } = await supabase
      .from('scans')
      .insert({ content, verdict: scanResult.verdict, risk_score: scanResult.riskScore, findings: scanResult.findings })
      .select()
      .maybeSingle();
    if (!error && data) {
      setScans((prev) => [data as ScanRecord, ...prev]);
    }
    setScanning(false);
  }

  async function deleteScan(id: string) {
    const { error } = await supabase.from('scans').delete().eq('id', id);
    if (!error) setScans((prev) => prev.filter((s) => s.id !== id));
  }

  function loadSample(id: string) {
    const sample = SAMPLES.find((s) => s.id === id);
    if (sample) {
      setInput(sample.content);
      setResult(null);
    }
  }

  const tabs: { id: Tab; label: string; icon: typeof Scan }[] = [
    { id: 'scan', label: 'Scanner', icon: Scan },
    { id: 'library', label: 'Threat Library', icon: Library },
    { id: 'history', label: 'History', icon: History },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.06),transparent_60%)]" />

      <header className="border-b border-slate-800/80 backdrop-blur bg-slate-950/70 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-gradient-to-br from-sky-500 to-cyan-400 shadow-lg shadow-sky-500/20">
              <ShieldHalf className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">PromptShield</h1>
              <p className="text-xs text-slate-500 leading-tight">Prompt injection detection</p>
            </div>
          </div>
          <nav className="flex gap-1 bg-slate-900/80 rounded-lg p-1 border border-slate-800">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  tab === id
                    ? 'bg-sky-500/15 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="relative max-w-4xl mx-auto px-4 py-8">
        {tab === 'scan' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-1">Scan a prompt</h2>
              <p className="text-sm text-slate-400">
                Paste any user message, LLM output, or retrieved web content. PromptShield checks it against
                known injection and jailbreak signatures before it reaches your model.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-3">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste the prompt or LLM output to analyze…"
                rows={6}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-lg p-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-600 resize-y transition-colors"
              />
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" /> Try a sample:
                </span>
                {SAMPLES.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => loadSample(s.id)}
                    className="text-xs px-2.5 py-1 rounded-full border border-slate-700 text-slate-300 hover:border-sky-600 hover:text-sky-300 transition-colors"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <button
                onClick={runScan}
                disabled={!input.trim() || scanning}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors shadow-lg shadow-sky-500/20"
              >
                {scanning ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
                {scanning ? 'Scanning…' : 'Run scan'}
              </button>
            </div>

            {result && (
              <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 animate-in">
                <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-4">
                  Scan report
                </h3>
                <ScanReport content={scannedText} result={result} />
              </div>
            )}
          </div>
        )}

        {tab === 'library' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-1">Threat library</h2>
              <p className="text-sm text-slate-400">
                Every rule the scanner matches against, grouped by attack category.
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
              <ThreatLibrary />
            </div>
          </div>
        )}

        {tab === 'history' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Total scans', value: stats.total, color: 'text-slate-200' },
                { label: 'Malicious', value: stats.malicious, color: 'text-red-400' },
                { label: 'Suspicious', value: stats.suspicious, color: 'text-amber-400' },
                { label: 'Safe', value: stats.safe, color: 'text-emerald-400' },
              ].map((s) => (
                <div key={s.label} className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                  <p className={`text-2xl font-bold tabular-nums ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-slate-500 mt-1">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
              <ScanHistory
                scans={scans}
                loading={historyLoading}
                onDelete={deleteScan}
                onSelect={(scan) => {
                  setInput(scan.content);
                  setScannedText(scan.content);
                  setResult(scanContent(scan.content));
                  setTab('scan');
                }}
              />
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-800/80 py-6 text-center text-xs text-slate-600">
        PromptShield · signature-based prompt injection detection
      </footer>
    </div>
  );
}
