import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  HelpCircle,
  Printer,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { ClaimStatus, FactCheckResult, VerdictType } from '../../shared/types';
import {
  CLAIM_STATUS_STYLES,
  SEVERITY_STYLES,
  VERDICT_STYLES,
  buildMarkdownReport,
  downloadFile,
  formatCheckDate,
} from '../lib/verdictMeta';

interface ReportViewProps {
  result: FactCheckResult;
  onReset: () => void;
}

function VerdictIcon({ verdict, className }: { verdict: VerdictType; className?: string }) {
  switch (verdict) {
    case 'likely_true':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'mixed_misleading':
      return <AlertTriangle className={className} aria-hidden="true" />;
    case 'likely_false':
      return <ShieldAlert className={className} aria-hidden="true" />;
    default:
      return <HelpCircle className={className} aria-hidden="true" />;
  }
}

function ClaimStatusIcon({ status }: { status: ClaimStatus }) {
  switch (status) {
    case 'supported':
      return <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14532D]" aria-hidden="true" />;
    case 'disputed':
      return <AlertTriangle className="h-4 w-4 shrink-0 text-[#92400E]" aria-hidden="true" />;
    case 'refuted':
      return <XCircle className="h-4 w-4 shrink-0 text-[#881337]" aria-hidden="true" />;
    default:
      return <HelpCircle className="h-4 w-4 shrink-0 text-[#52525B]" aria-hidden="true" />;
  }
}

function MetricBar({
  label,
  value,
  barClass,
}: {
  label: string;
  value: number;
  barClass: string;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <span className="text-[#464643]">{label}</span>
        <span className="font-mono text-sm font-medium text-[#161616] tabular-nums">
          {value}/100
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E6E2DA]">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barClass}`}
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
      </div>
    </div>
  );
}

export function ReportView({ result, onReset }: ReportViewProps) {
  const [copied, setCopied] = useState(false);
  const style = VERDICT_STYLES[result.verdict];

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(buildMarkdownReport(result));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleExportJson = () => {
    const safeId = result.id.slice(0, 8);
    downloadFile(
      JSON.stringify(result, null, 2),
      `veritas-dossier-${safeId}.json`,
      'application/json'
    );
  };

  const handlePrint = () => {
    window.print();
  };

  const confidenceLabel =
    result.confidence === 'high'
      ? 'High confidence'
      : result.confidence === 'medium'
      ? 'Moderate confidence'
      : 'Low confidence';

  return (
    <article
      id="verification-dossier"
      className="print-full rounded-lg border border-[#E2DFD9] bg-white"
    >
      {/* Top Verdict Summary Header */}
      <div className={`border-b ${style.borderClass} ${style.surfaceClass} px-6 py-6 sm:px-8 sm:py-7`}>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B5B58]">
              <span className="capitalize">{result.mode === 'url' ? 'URL Analysis' : result.mode === 'article' ? 'Article Excerpt' : 'Headline / Claim'}</span>
              <span aria-hidden="true">&middot;</span>
              <span className="tabular-nums">{formatCheckDate(result.checkedAt)}</span>
              <span aria-hidden="true">&middot;</span>
              <span>{confidenceLabel}</span>
            </div>

            <div className="flex items-center gap-2.5">
              <VerdictIcon verdict={result.verdict} className={`h-6 w-6 shrink-0 ${style.textClass}`} />
              <h3 className={`font-display text-2xl font-semibold tracking-tight sm:text-3xl ${style.textClass}`}>
                {result.verdictLabel}
              </h3>
            </div>

            <p className="max-w-2xl text-sm leading-relaxed text-[#3F3F3C] sm:text-base">
              {result.headlineSummary}
            </p>
          </div>

          <div className="shrink-0 sm:text-right">
            <p className="text-xs font-medium text-[#5B5B58]">Credibility Score</p>
            <p className="mt-1 font-mono text-4xl font-semibold tracking-tight text-[#161616] tabular-nums">
              {result.metrics.credibilityScore}
              <span className="text-lg font-normal text-[#5B5B58]">/100</span>
            </p>
          </div>
        </div>
      </div>

      {/* Asymmetric Broadsheet Layout: 70% Analysis / 30% Evidence Rail */}
      <div className="grid grid-cols-1 divide-y divide-[#E2DFD9] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Main Editorial Analysis Column */}
        <div className="space-y-8 p-6 sm:p-8 lg:col-span-8">
          {/* Submission Reference */}
          <section className="space-y-2 border-b border-[#E2DFD9] pb-6">
            <h4 className="text-xs font-semibold text-[#5B5B58]">Submitted Material</h4>
            {result.sourceTitle && (
              <p className="font-display text-base font-medium text-[#161616]">
                {result.sourceTitle}
              </p>
            )}
            {result.mode === 'url' ? (
              <a
                href={result.originalInput}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 break-all text-sm text-[#1B3B6F] underline underline-offset-4 hover:text-[#142D54]"
              >
                {result.originalInput}
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            ) : (
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#3F3F3C] max-h-40 overflow-y-auto">
                {result.originalInput}
              </p>
            )}
          </section>

          {/* Assessment Narrative */}
          <section className="space-y-3">
            <h4 className="font-display text-xl font-medium text-[#161616]">
              Verification Findings
            </h4>
            <p className="max-w-prose text-[15px] leading-relaxed text-[#2C2C2A]">
              {result.detailedSummary}
            </p>
          </section>

          {/* Metric Sub-Scores */}
          <section className="space-y-4 border-t border-[#E2DFD9] pt-6">
            <h4 className="font-display text-xl font-medium text-[#161616]">
              Evaluation Breakdown
            </h4>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <MetricBar
                label="Factual Consistency"
                value={result.metrics.factualConsistency}
                barClass={style.barClass}
              />
              <MetricBar
                label="Source Transparency"
                value={result.metrics.sourceTransparency}
                barClass={style.barClass}
              />
              <MetricBar
                label="Language Neutrality"
                value={result.metrics.languageNeutrality}
                barClass={style.barClass}
              />
            </div>
          </section>

          {/* Claim-by-Claim Decomposition */}
          <section className="space-y-4 border-t border-[#E2DFD9] pt-6">
            <h4 className="font-display text-xl font-medium text-[#161616]">
              Claim-by-Claim Breakdown
            </h4>
            {result.claims.length === 0 ? (
              <p className="text-sm text-[#5B5B58]">
                No distinct sub-claims could be isolated from this submission.
              </p>
            ) : (
              <ul className="divide-y divide-[#E2DFD9]">
                {result.claims.map((item, idx) => {
                  const statusMeta = CLAIM_STATUS_STYLES[item.status];
                  return (
                    <li key={`${item.claim}-${idx}`} className="py-4 first:pt-1 last:pb-0">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                        <p className="font-medium text-[#161616] text-[15px] leading-snug">
                          {item.claim}
                        </p>
                        <div className={`flex shrink-0 items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${statusMeta.textClass}`}>
                          <ClaimStatusIcon status={item.status} />
                          <span>{statusMeta.label}</span>
                        </div>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-[#464643]">
                        {item.explanation}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Manipulation & Rhetorical Signals */}
          <section className="space-y-4 border-t border-[#E2DFD9] pt-6">
            <h4 className="font-display text-xl font-medium text-[#161616]">
              Rhetorical &amp; Framing Signals
            </h4>
            {result.manipulationSignals.length === 0 ? (
              <p className="text-sm text-[#464643]">
                No prominent sensationalist framing, false urgency, or manipulative rhetorical cues
                were identified in the submitted wording.
              </p>
            ) : (
              <ul className="divide-y divide-[#E2DFD9]">
                {result.manipulationSignals.map((sig, idx) => {
                  const sevMeta = SEVERITY_STYLES[sig.severity];
                  return (
                    <li key={`${sig.type}-${idx}`} className="py-4 first:pt-1 last:pb-0 space-y-1.5">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-sm font-semibold text-[#161616]">{sig.type}</span>
                        <span aria-hidden="true" className="text-xs text-[#9C978E]">&middot;</span>
                        <span className={`text-xs font-medium ${sevMeta.textClass}`}>
                          {sevMeta.label}
                        </span>
                      </div>
                      {sig.excerpt && (
                        <p className="font-display text-sm italic text-[#464643]">
                          &ldquo;{sig.excerpt}&rdquo;
                        </p>
                      )}
                      <p className="text-sm leading-relaxed text-[#464643]">{sig.explanation}</p>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Right Evidence Margin Rail */}
        <aside className="space-y-7 bg-[#FAF9F6] p-6 sm:p-8 lg:col-span-4">
          {/* Action Toolbar */}
          <div className="no-print space-y-2.5 border-b border-[#E2DFD9] pb-6">
            <h4 className="text-xs font-semibold text-[#5B5B58]">Dossier Actions</h4>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#D4D0C8] bg-white px-3 py-2 text-xs font-medium text-[#161616] hover:bg-[#F2F0EC] transition-colors whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#14532D]" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy Report
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#D4D0C8] bg-white px-3 py-2 text-xs font-medium text-[#161616] hover:bg-[#F2F0EC] transition-colors whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Export JSON
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#D4D0C8] bg-white px-3 py-2 text-xs font-medium text-[#161616] hover:bg-[#F2F0EC] transition-colors whitespace-nowrap"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                Print
              </button>
            </div>
            <button
              type="button"
              onClick={onReset}
              className="mt-1 inline-block cursor-pointer text-xs font-medium text-[#1B3B6F] underline underline-offset-4 hover:text-[#142D54]"
            >
              Check another claim
            </button>
          </div>

          {/* Grounded Web Sources */}
          <section className="space-y-3">
            <h4 className="text-xs font-semibold text-[#161616]">
              Corroborating Sources ({result.sources.length})
            </h4>
            {result.sources.length === 0 ? (
              <p className="text-xs leading-relaxed text-[#5B5B58]">
                No direct web citation links were attached to this summary. Treat the verdict
                cautiously and consult primary reporting independently.
              </p>
            ) : (
              <ol className="space-y-3">
                {result.sources.map((src, idx) => (
                  <li key={`${src.url}-${idx}`} className="border-b border-[#E2DFD9] pb-3 last:border-b-0 last:pb-0">
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block space-y-0.5"
                    >
                      <span className="flex items-start justify-between gap-2 text-sm font-medium text-[#1B3B6F] group-hover:underline underline-offset-2">
                        <span className="line-clamp-2">{src.title}</span>
                        <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </span>
                      <span className="block text-xs text-[#5B5B58]">
                        {idx + 1}. {src.domain}
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {/* Verification Recommendations */}
          {result.recommendations.length > 0 && (
            <section className="space-y-2.5 border-t border-[#E2DFD9] pt-6">
              <h4 className="text-xs font-semibold text-[#161616]">Recommended Next Steps</h4>
              <ul className="space-y-2 text-xs leading-relaxed text-[#464643] list-disc pl-4">
                {result.recommendations.map((rec, idx) => (
                  <li key={idx}>{rec}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Limitations */}
          <section className="space-y-2 border-t border-[#E2DFD9] pt-6">
            <h4 className="text-xs font-semibold text-[#5B5B58]">Scope &amp; Limitations</h4>
            <p className="text-xs leading-relaxed text-[#5B5B58]">{result.limitations}</p>
          </section>
        </aside>
      </div>
    </article>
  );
}
