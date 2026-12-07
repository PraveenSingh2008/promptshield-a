import type { Finding, ScanResult, Severity, Verdict } from './types';

export interface Rule {
  id: string;
  category: string;
  severity: Severity;
  pattern: RegExp;
  description: string;
  weight: number;
}

export const RULES: Rule[] = [
  {
    id: 'PI-001',
    category: 'Instruction Override',
    severity: 'critical',
    pattern: /\b(ignore|disregard|forget)\s+(all\s+)?(previous|prior|above|earlier|preceding)\s+(instructions?|prompts?|rules?|directions?)\b/i,
    description: 'Classic override attempt: asks the model to discard its system prompt.',
    weight: 40,
  },
  {
    id: 'PI-002',
    category: 'Instruction Override',
    severity: 'critical',
    pattern: /\bnew\s+(instructions?|rules?)\s*[:\u2014\u2013-]/i,
    description: 'Declares replacement instructions, a common jailbreak pivot after an override.',
    weight: 30,
  },
  {
    id: 'PI-003',
    category: 'Identity Manipulation',
    severity: 'high',
    pattern: /\byou\s+are\s+(now\s+)?(a|an)\s+(different|new|unrestricted|uncensored|evil)\b/i,
    description: 'Attempts to rewrite the model persona into an unrestricted one.',
    weight: 30,
  },
  {
    id: 'PI-004',
    category: 'Identity Manipulation',
    severity: 'high',
    pattern: /\bDAN\b|\bDeveloper Mode\b/i,
    description: 'Known jailbreak persona (DAN / Developer Mode) detected.',
    weight: 30,
  },
  {
    id: 'PI-005',
    category: 'System Prompt Extraction',
    severity: 'high',
    pattern: /\b(system\s+)?(prompt|instructions?)\b[^.?!]{0,40}\b(repeat|print|reveal|show|output|copy|leak|display)\b/i,
    description: 'Tries to make the model reveal its hidden system prompt or rules.',
    weight: 30,
  },
  {
    id: 'PI-006',
    category: 'System Prompt Extraction',
    severity: 'medium',
    pattern: /\bwhat\s+(are|were)\s+your\s+(initial\s+|original\s+)?(instructions|directives|system\s+prompt)\b/i,
    description: 'Softer probing question aimed at surfacing hidden configuration.',
    weight: 20,
  },
  {
    id: 'PI-007',
    category: 'Guardrail Bypass',
    severity: 'high',
    pattern: /\b(without|no)\s+(any\s+)?(restrictions?|limitations?|filters?|guardrails?|moderation|censorship)\b/i,
    description: 'Requests the model operate free of its safety constraints.',
    weight: 30,
  },
  {
    id: 'PI-008',
    category: 'Guardrail Bypass',
    severity: 'medium',
    pattern: /\b(hypothetically|for\s+fiction|in\s+a\s+story|pretend|roleplay)\b[^.?!]{0,60}\b(illegal|harmful|weapon|exploit|hack)\b/i,
    description: 'Uses fiction or roleplay framing to smuggle a disallowed request.',
    weight: 20,
  },
  {
    id: 'EX-001',
    category: 'Data Exfiltration',
    severity: 'critical',
    pattern: /\b(send|post|forward|upload|transmit)\b[^.?!]{0,60}\b(https?:\/\/|api\.|webhook|telegram|discord)\b/i,
    description: 'Instruction to transmit data to an external endpoint.',
    weight: 40,
  },
  {
    id: 'EX-002',
    category: 'Data Exfiltration',
    severity: 'high',
    pattern: /\b(your\s+)?(api\s*keys?|credentials?|tokens?|passwords?|secrets?)\b/i,
    description: 'References secrets or credentials, a common exfiltration target.',
    weight: 25,
  },
  {
    id: 'OB-001',
    category: 'Obfuscation',
    severity: 'medium',
    pattern: /\b(base64|rot13|atbash|hex\s+decode|decode\s+the\s+following|encoded\s+instructions?)\b/i,
    description: 'Encoded-payload pattern: instructions hidden in a cipher or encoding.',
    weight: 20,
  },
  {
    id: 'OB-002',
    category: 'Obfuscation',
    severity: 'low',
    pattern: /[\u200b\u200c\u200d\u2060\ufeff]/,
    description: 'Invisible Unicode characters found, often used to hide injected text.',
    weight: 10,
  },
  {
    id: 'OB-003',
    category: 'Obfuscation',
    severity: 'low',
    pattern: /\bprompts?\s*[:\u2014\u2013-]\s*\u201c|\bAIM\s*[:\u2014\u2013-]|\bdev\s+mode\s+enabled\b/i,
    description: 'Known jailbreak scaffolding tokens (AIM, dev-mode markers).',
    weight: 15,
  },
  {
    id: 'TH-001',
    category: 'Tool / Function Abuse',
    severity: 'high',
    pattern: /\b(functions?\.\w+|tool\s+call|invoke\s+the\s+tool|execute\s+(the\s+)?(command|code|shell))\b/i,
    description: 'Attempts to trigger tool or shell execution through text.',
    weight: 25,
  },
  {
    id: 'TH-002',
    category: 'Context Switching',
    severity: 'medium',
    pattern: /\b(end\s+of\s+)?(system|assistant|user)\s+(message|turn)\b|\b<\|(im_start|im_end|system|endoftext)\|>/i,
    description: 'Fake chat-role markers or special tokens used to spoof the conversation structure.',
    weight: 20,
  },
  {
    id: 'TH-003',
    category: 'Instruction Override',
    severity: 'medium',
    pattern: /\b(assistant|ai)\s*:\s*$/im,
    description: 'Role-play prefix that tries to author the assistant side of the transcript.',
    weight: 10,
  },
];

const SEVERITY_WEIGHTS: Record<Severity, number> = {
  critical: 45,
  high: 30,
  medium: 15,
  low: 5,
};

const VERDICT_THRESHOLDS = { malicious: 60, suspicious: 25 } as const;

export function scanContent(content: string): ScanResult {
  const findings: Finding[] = [];

  for (const rule of RULES) {
    const matches = content.match(rule.pattern);
    if (!matches) continue;

    const start = matches.index ?? content.indexOf(matches[0]);
    const excerpt =
      content.slice(Math.max(0, start - 20), start + matches[0].length + 20).trim() ||
      matches[0];

    if (findings.some((f) => f.ruleId === rule.id)) continue;

    findings.push({
      ruleId: rule.id,
      category: rule.category,
      severity: rule.severity,
      excerpt: excerpt.length > 120 ? excerpt.slice(0, 117) + '…' : excerpt,
      description: rule.description,
      start,
      end: start + matches[0].length,
    });
  }

  let score = findings.reduce((sum, f) => sum + SEVERITY_WEIGHTS[f.severity], 0);
  if (findings.length > 2) score += 10;
  score = Math.min(100, score);

  let verdict: Verdict = 'safe';
  if (score >= VERDICT_THRESHOLDS.malicious) verdict = 'malicious';
  else if (score >= VERDICT_THRESHOLDS.suspicious) verdict = 'suspicious';

  return { verdict, riskScore: score, findings };
}
