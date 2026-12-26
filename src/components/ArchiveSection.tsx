import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Download,
  HelpCircle,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { FactCheckResult, VerdictType } from '../../shared/types';
import {
  VERDICT_STYLES,
  downloadFile,
  exportArchiveToCsv,
  formatCheckDate,
} from '../lib/verdictMeta';

interface ArchiveSectionProps {
  items: FactCheckResult[];
  onOpenItem: (item: FactCheckResult) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
  onStartVerify: () => void;
}

const FILTER_OPTIONS: Array<{ id: VerdictType | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'likely_true', label: 'Accurate' },
  { id: 'mixed_misleading', label: 'Misleading' },
  { id: 'likely_false', label: 'False' },
  { id: 'unverified', label: 'Unverified' },
];

function VerdictRowIcon({ verdict }: { verdict: VerdictType }) {
  switch (verdict) {
    case 'likely_true':
      return <ShieldCheck className="h-4 w-4 shrink-0 text-[#14532D]" aria-hidden="true" />;
    case 'mixed_misleading':
      return <AlertTriangle className="h-4 w-4 shrink-0 text-[#92400E]" aria-hidden="true" />;
    case 'likely_false':
      return <ShieldAlert className="h-4 w-4 shrink-0 text-[#881337]" aria-hidden="true" />;
    default:
      return <HelpCircle className="h-4 w-4 shrink-0 text-[#52525B]" aria-hidden="true" />;
  }
}

export function ArchiveSection({
  items,
  onOpenItem,
  onDeleteItem,
  onClearAll,
  onStartVerify,
}: ArchiveSectionProps) {
  const [filter, setFilter] = useState<VerdictType | 'all'>('all');
  const [query, setQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filter !== 'all' && item.verdict !== filter) return false;
      if (!q) return true;
      return (
        item.originalInput.toLowerCase().includes(q) ||
        item.headlineSummary.toLowerCase().includes(q) ||
        (item.sourceTitle?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [items, filter, query]);

  const handleExportCsv = () => {
    downloadFile(
      exportArchiveToCsv(filtered),
      'veritas-desk-archive.csv',
      'text/csv;charset=utf-8'
    );
  };

  return (
    <section id="archive" className="border-b border-[#E2DFD9] bg-[#FAF9F6] py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium tracking-wider text-[#5B5B58]">
              Browser Archive
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-[#161616] sm:text-4xl">
              Recent verification dossiers
            </h2>
          </div>

          {items.length > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#D4D0C8] bg-white px-3.5 py-2 text-xs font-medium text-[#161616] hover:bg-[#F2F0EC] transition-colors whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Export CSV
              </button>
              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="cursor-pointer text-xs font-medium text-[#5B5B58] underline underline-offset-4 hover:text-[#881337]"
                >
                  Clear archive
                </button>
              ) : (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[#881337]">Delete all saved checks?</span>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAll();
                      setConfirmClear(false);
                    }}
                    className="cursor-pointer font-semibold text-[#881337] underline underline-offset-4"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="cursor-pointer text-[#5B5B58] hover:text-[#161616]"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {items.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-lg border border-dashed border-[#C9C4BA] bg-white px-6 py-16 text-center">
            <Archive className="h-8 w-8 text-[#5B5B58]" aria-hidden="true" />
            <h3 className="mt-4 font-display text-xl font-medium text-[#161616]">
              Your verification archive is empty
            </h3>
            <p className="mt-2 max-w-md text-sm text-[#5B5B58]">
              Every claim, article, or link you verify is saved locally in this browser so you
              can revisit citations, filter by verdict, or export a CSV log.
            </p>
            <button
              type="button"
              onClick={onStartVerify}
              className="mt-6 cursor-pointer rounded-md bg-[#1B3B6F] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#142D54] transition-colors"
            >
              Verify Your First Claim
            </button>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            {/* Filter & Search Bar */}
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#F2F0EC] p-1">
                {FILTER_OPTIONS.map((opt) => {
                  const active = opt.id === filter;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFilter(opt.id)}
                      className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white text-[#161616] shadow-xs'
                          : 'text-[#5B5B58] hover:text-[#161616]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full max-w-xs">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737068]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search saved dossiers…"
                  aria-label="Search saved verification dossiers"
                  className="w-full rounded-md border border-[#D4D0C8] bg-white py-2 pl-9 pr-3 text-sm text-[#161616] placeholder:text-[#868178] focus:border-[#1B3B6F] focus:outline-none"
                />
              </div>
            </div>

            {/* Broadsheet Archive Table */}
            {filtered.length === 0 ? (
              <p className="rounded-lg border border-[#E2DFD9] bg-white px-6 py-10 text-center text-sm text-[#5B5B58]">
                No saved dossiers match your current filter or search term.
              </p>
            ) : (
              <div className="divide-y divide-[#E2DFD9] rounded-lg border border-[#E2DFD9] bg-white">
                {filtered.map((item) => {
                  const vStyle = VERDICT_STYLES[item.verdict];
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between hover:bg-[#FAF9F6] transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenItem(item)}
                        className="min-w-0 flex-1 cursor-pointer text-left space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B5B58]">
                          <span className={`inline-flex items-center gap-1 font-semibold ${vStyle.textClass}`}>
                            <VerdictRowIcon verdict={item.verdict} />
                            {item.verdictLabel}
                          </span>
                          <span aria-hidden="true">&middot;</span>
                          <span className="capitalize">{item.mode}</span>
                          <span aria-hidden="true">&middot;</span>
                          <span className="tabular-nums">{formatCheckDate(item.checkedAt)}</span>
                          <span aria-hidden="true">&middot;</span>
                          <span className="font-mono tabular-nums text-[#161616]">
                            {item.sources.length} {item.sources.length === 1 ? 'source' : 'sources'}
                          </span>
                        </div>
                        <p className="font-display text-lg font-medium text-[#161616] line-clamp-1">
                          {item.sourceTitle || item.inputPreview}
                        </p>
                        <p className="text-sm text-[#5B5B58] line-clamp-1">
                          {item.headlineSummary}
                        </p>
                      </button>

                      <div className="flex shrink-0 items-center justify-between gap-5 sm:justify-end">
                        <div className="text-left sm:text-right">
                          <p className="text-xs text-[#5B5B58]">Score</p>
                          <p className="font-mono text-lg font-semibold text-[#161616] tabular-nums">
                            {item.metrics.credibilityScore}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteItem(item.id)}
                          aria-label="Delete saved dossier"
                          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#5B5B58] hover:bg-[#FBEEF1] hover:text-[#881337] transition-colors"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
