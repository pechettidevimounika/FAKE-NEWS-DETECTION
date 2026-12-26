import { useState, useEffect, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, Globe, FileText, Loader2, Quote, RotateCcw } from 'lucide-react';
import type { FactCheckResult, InputMode, SampleClaim } from '../../shared/types';
import { SAMPLE_CLAIMS } from '../lib/sampleClaims';
import { ReportView } from './ReportView';

interface VerifierSectionProps {
  activeResult: FactCheckResult | null;
  onResultCreated: (result: FactCheckResult) => void;
  onClearActiveResult: () => void;
}

const MODE_OPTIONS: Array<{
  id: InputMode;
  label: string;
  placeholder: string;
  helper: string;
  icon: typeof Quote;
}> = [
  {
    id: 'claim',
    label: 'Headline or Claim',
    placeholder: 'Paste a news headline, viral quote, or factual statement to verify…',
    helper: 'Best for single headlines, social media claims, or statistical assertions.',
    icon: Quote,
  },
  {
    id: 'article',
    label: 'Article Text',
    placeholder: 'Paste the full paragraph or article excerpt here for claim-by-claim decomposition…',
    helper: 'Up to 15,000 characters. Multiple assertions will be evaluated individually.',
    icon: FileText,
  },
  {
    id: 'url',
    label: 'Article URL',
    placeholder: 'https://example.com/news/article-to-verify',
    helper: 'Provide a public http:// or https:// link to inspect its reporting and citations.',
    icon: Globe,
  },
];

const LOADING_MESSAGES = [
  'Reading submission and isolating checkable claims…',
  'Cross-referencing public reporting and institutional sources…',
  'Evaluating framing, sourcing transparency, and rhetorical cues…',
  'Assembling structured verification dossier…',
];

export function VerifierSection({
  activeResult,
  onResultCreated,
  onClearActiveResult,
}: VerifierSectionProps) {
  const [mode, setMode] = useState<InputMode>('claim');
  const [content, setContent] = useState('');
  const [sourceTitle, setSourceTitle] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading) {
      setLoadingStep(0);
      return;
    }
    const timer = window.setInterval(() => {
      setLoadingStep((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [isLoading]);

  const currentMode = MODE_OPTIONS.find((m) => m.id === mode) ?? MODE_OPTIONS[0];

  const handleLoadSample = (sample: SampleClaim) => {
    setMode(sample.mode);
    setContent(sample.content);
    setSourceTitle('');
    setError(null);
  };

  const handleResetForm = () => {
    setContent('');
    setSourceTitle('');
    setError(null);
    onClearActiveResult();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (trimmed.length < 8) {
      setError('Please enter at least a short claim, headline, or article URL before verifying.');
      return;
    }
    if (mode === 'url' && !/^https?:\/\/\S+$/i.test(trimmed)) {
      setError('Article URLs must start with http:// or https://.');
      return;
    }

    setError(null);
    setIsLoading(true);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          content: trimmed,
          sourceTitle: sourceTitle.trim() || undefined,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as FactCheckResult & {
        error?: string;
      };

      if (!response.ok) {
        setError(payload.error || 'Verification failed. Please review your input and try again.');
        return;
      }

      onResultCreated(payload);
      window.setTimeout(() => {
        document.getElementById('verification-dossier')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 60);
    } catch {
      setError('Unable to reach the verification server. Check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section id="verify-desk" className="border-b border-[#E2DFD9] bg-[#F2F0EC]/65 py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium tracking-wider text-[#5B5B58]">
              Verification Desk
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-[#161616] sm:text-4xl">
              Submit a headline, article, or link
            </h2>
          </div>
          <p className="max-w-sm text-sm text-[#5B5B58]">
            Completed dossiers are saved automatically in your browser archive below.
          </p>
        </div>

        {/* Input Form Surface */}
        <form
          onSubmit={handleSubmit}
          className="no-print mt-8 rounded-lg border border-[#E2DFD9] bg-white p-6 sm:p-8"
        >
          {/* Mode Segmented Control */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="tablist"
              aria-label="Verification input mode"
              className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#F2F0EC] p-1"
            >
              {MODE_OPTIONS.map((option) => {
                const Icon = option.icon;
                const active = option.id === mode;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setMode(option.id);
                      setError(null);
                    }}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-[#161616] shadow-xs'
                        : 'text-[#5B5B58] hover:text-[#161616]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {option.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleResetForm}
              className="inline-flex cursor-pointer items-center gap-1.5 self-start text-xs font-medium text-[#5B5B58] hover:text-[#161616] sm:self-auto"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Clear desk
            </button>
          </div>

          {/* Primary Input */}
          <div className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="verify-content-input"
                className="block text-sm font-medium text-[#161616]"
              >
                {currentMode.label}
              </label>
              {mode === 'url' ? (
                <input
                  id="verify-content-input"
                  type="url"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={currentMode.placeholder}
                  disabled={isLoading}
                  className="mt-2 w-full rounded-md border border-[#D4D0C8] bg-[#FAF9F6] px-4 py-3 text-sm text-[#161616] placeholder:text-[#868178] focus:border-[#1B3B6F] focus:bg-white focus:outline-none disabled:opacity-60"
                />
              ) : (
                <textarea
                  id="verify-content-input"
                  rows={mode === 'article' ? 7 : 4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={currentMode.placeholder}
                  maxLength={15000}
                  disabled={isLoading}
                  className="mt-2 w-full resize-y rounded-md border border-[#D4D0C8] bg-[#FAF9F6] px-4 py-3 text-sm leading-relaxed text-[#161616] placeholder:text-[#868178] focus:border-[#1B3B6F] focus:bg-white focus:outline-none disabled:opacity-60"
                />
              )}
              <div className="mt-1.5 flex items-center justify-between gap-4 text-xs text-[#5B5B58]">
                <span>{currentMode.helper}</span>
                {mode !== 'url' && (
                  <span className="font-mono tabular-nums shrink-0">
                    {content.length.toLocaleString()}/15,000
                  </span>
                )}
              </div>
            </div>

            {/* Optional Outlet / Title */}
            <div className="max-w-md">
              <label
                htmlFor="source-title-input"
                className="block text-xs font-medium text-[#5B5B58]"
              >
                Publication or context label (optional)
              </label>
              <input
                id="source-title-input"
                type="text"
                value={sourceTitle}
                onChange={(e) => setSourceTitle(e.target.value)}
                placeholder="e.g., Forwarded message, blog post, or outlet name"
                maxLength={200}
                disabled={isLoading}
                className="mt-1.5 w-full rounded-md border border-[#D4D0C8] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#161616] placeholder:text-[#868178] focus:border-[#1B3B6F] focus:bg-white focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>

          {/* Sample Claims Strip */}
          <div className="mt-6 border-t border-[#E2DFD9] pt-5">
            <p className="text-xs font-medium text-[#5B5B58]">Try a sample submission:</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {SAMPLE_CLAIMS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleLoadSample(sample)}
                  className="cursor-pointer rounded-md border border-[#E2DFD9] bg-[#FAF9F6] px-3 py-1.5 text-left text-xs text-[#161616] hover:border-[#C9C4BA] hover:bg-[#F2F0EC] transition-colors disabled:opacity-50"
                >
                  <span className="text-[#5B5B58]">{sample.category} &middot; </span>
                  <span className="font-medium">{sample.title}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Error Notice */}
          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-md border border-[#E7BEC8] bg-[#FBEEF1] px-4 py-3 text-sm text-[#881337]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit Footer */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-[#5B5B58]">
              {isLoading ? (
                <span className="inline-flex items-center gap-2 text-[#161616]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1B3B6F]" aria-hidden="true" />
                  {LOADING_MESSAGES[loadingStep]}
                </span>
              ) : (
                <span>Checks are not retained on the server after the dossier is returned.</span>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading || content.trim().length === 0}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-md bg-[#1B3B6F] px-6 py-3 text-sm font-medium text-white hover:bg-[#142D54] transition-colors disabled:cursor-not-allowed disabled:opacity-55 whitespace-nowrap shrink-0"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Verifying…
                </>
              ) : (
                <>
                  Verify Submission
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Result Dossier Output */}
        {activeResult && !isLoading && (
          <div className="mt-10">
            <ReportView
              result={activeResult}
              onReset={() => {
                handleResetForm();
                document.getElementById('verify-content-input')?.focus();
              }}
            />
          </div>
        )}
      </div>
    </section>
  );
}
