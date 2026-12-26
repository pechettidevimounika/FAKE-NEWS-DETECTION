import type { ClaimStatus, FactCheckResult, SignalSeverity, VerdictType } from '../../shared/types';

export interface VerdictStyle {
  label: string;
  shortLabel: string;
  description: string;
  textClass: string;
  surfaceClass: string;
  borderClass: string;
  barClass: string;
}

export const VERDICT_STYLES: Record<VerdictType, VerdictStyle> = {
  likely_true: {
    label: 'Likely Accurate',
    shortLabel: 'Accurate',
    description: 'Core assertions align consistently with independent, verifiable sources.',
    textClass: 'text-[#14532D]',
    surfaceClass: 'bg-[#ECF5F0]',
    borderClass: 'border-[#B9DBC7]',
    barClass: 'bg-[#14532D]',
  },
  mixed_misleading: {
    label: 'Mixed or Misleading',
    shortLabel: 'Misleading',
    description: 'Contains verifiable elements alongside omissions, exaggerations, or disputed framing.',
    textClass: 'text-[#92400E]',
    surfaceClass: 'bg-[#FCF5E8]',
    borderClass: 'border-[#EAD2A8]',
    barClass: 'bg-[#B45309]',
  },
  likely_false: {
    label: 'Likely False',
    shortLabel: 'False',
    description: 'Primary factual claims are contradicted by documented records or credible reporting.',
    textClass: 'text-[#881337]',
    surfaceClass: 'bg-[#FBEEF1]',
    borderClass: 'border-[#E7BEC8]',
    barClass: 'bg-[#9F1239]',
  },
  unverified: {
    label: 'Unverified',
    shortLabel: 'Unverified',
    description: 'Insufficient public evidence was found to confirm or refute the central claim.',
    textClass: 'text-[#3F3F46]',
    surfaceClass: 'bg-[#F2F0EC]',
    borderClass: 'border-[#D4D0C8]',
    barClass: 'bg-[#52525B]',
  },
};

export const CLAIM_STATUS_STYLES: Record<
  ClaimStatus,
  { label: string; textClass: string; dotClass: string }
> = {
  supported: {
    label: 'Supported',
    textClass: 'text-[#14532D]',
    dotClass: 'bg-[#14532D]',
  },
  disputed: {
    label: 'Disputed',
    textClass: 'text-[#92400E]',
    dotClass: 'bg-[#B45309]',
  },
  refuted: {
    label: 'Refuted',
    textClass: 'text-[#881337]',
    dotClass: 'bg-[#9F1239]',
  },
  unverified: {
    label: 'Unverified',
    textClass: 'text-[#52525B]',
    dotClass: 'bg-[#71717A]',
  },
};

export const SEVERITY_STYLES: Record<SignalSeverity, { label: string; textClass: string }> = {
  low: { label: 'Low concern', textClass: 'text-[#5B5B58]' },
  moderate: { label: 'Moderate concern', textClass: 'text-[#92400E]' },
  high: { label: 'High concern', textClass: 'text-[#881337]' },
};

export function formatCheckDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function buildMarkdownReport(result: FactCheckResult): string {
  const lines: string[] = [
    `# Veritas Desk — Verification Dossier`,
    ``,
    `**Verdict:** ${result.verdictLabel} (${result.confidence} confidence)`,
    `**Credibility Score:** ${result.metrics.credibilityScore}/100`,
    `**Checked:** ${formatCheckDate(result.checkedAt)}`,
    `**Input Mode:** ${result.mode}`,
    ``,
    `## Summary`,
    `${result.headlineSummary}`,
    ``,
    `${result.detailedSummary}`,
    ``,
    `## Sub-Scores`,
    `- Factual Consistency: ${result.metrics.factualConsistency}/100`,
    `- Source Transparency: ${result.metrics.sourceTransparency}/100`,
    `- Language Neutrality: ${result.metrics.languageNeutrality}/100`,
    ``,
  ];

  if (result.claims.length > 0) {
    lines.push(`## Claim-by-Claim Breakdown`);
    for (const c of result.claims) {
      lines.push(`- **[${CLAIM_STATUS_STYLES[c.status].label}]** ${c.claim} — ${c.explanation}`);
    }
    lines.push(``);
  }

  if (result.manipulationSignals.length > 0) {
    lines.push(`## Rhetorical & Manipulation Signals`);
    for (const s of result.manipulationSignals) {
      lines.push(`- **${s.type}** (${SEVERITY_STYLES[s.severity].label}): ${s.explanation}`);
      if (s.excerpt) lines.push(`  > "${s.excerpt}"`);
    }
    lines.push(``);
  }

  if (result.sources.length > 0) {
    lines.push(`## Referenced Sources`);
    for (const src of result.sources) {
      lines.push(`- [${src.title}](${src.url}) (${src.domain})`);
    }
    lines.push(``);
  }

  lines.push(`## Limitations`);
  lines.push(result.limitations);

  return lines.join('\n');
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportArchiveToCsv(items: FactCheckResult[]): string {
  const escape = (val: string | number) => {
    const str = String(val ?? '').replaceAll('"', '""');
    return `"${str}"`;
  };
  const header = [
    'Checked At',
    'Mode',
    'Verdict',
    'Confidence',
    'Credibility Score',
    'Factual Consistency',
    'Source Transparency',
    'Language Neutrality',
    'Submission Preview',
    'Headline Summary',
  ].join(',');

  const rows = items.map((item) =>
    [
      escape(item.checkedAt),
      escape(item.mode),
      escape(item.verdictLabel),
      escape(item.confidence),
      escape(item.metrics.credibilityScore),
      escape(item.metrics.factualConsistency),
      escape(item.metrics.sourceTransparency),
      escape(item.metrics.languageNeutrality),
      escape(item.inputPreview),
      escape(item.headlineSummary),
    ].join(',')
  );

  return [header, ...rows].join('\n');
}
