export type Severity = 'critical' | 'high' | 'medium' | 'low';

export type Verdict = 'safe' | 'suspicious' | 'malicious';

export interface Finding {
  ruleId: string;
  category: string;
  severity: Severity;
  excerpt: string;
  description: string;
  start: number;
  end: number;
}

export interface ScanResult {
  verdict: Verdict;
  riskScore: number;
  findings: Finding[];
}

export interface ScanRecord {
  id: string;
  content: string;
  verdict: Verdict;
  risk_score: number;
  findings: Finding[];
  created_at: string;
}
