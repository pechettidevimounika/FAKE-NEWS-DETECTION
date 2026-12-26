import { useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';

interface HeroSectionProps {
  onStartVerify: () => void;
  onViewMethodology: () => void;
}

const CAPABILITIES = [
  {
    index: '01',
    title: 'Live Web Corroboration',
    description: 'Cross-references statements directly against public reporting and primary institutional records.',
  },
  {
    index: '02',
    title: 'Claim Decomposition',
    description: 'Breaks dense articles down into individual checkable assertions with clear per-claim verdicts.',
  },
  {
    index: '03',
    title: 'Rhetorical Signal Detection',
    description: 'Highlights false urgency, anonymous sourcing, cherry-picked figures, and manipulative framing.',
  },
  {
    index: '04',
    title: 'Exportable Dossiers',
    description: 'Save checks in your browser archive, copy Markdown summaries, print reports, or download JSON.',
  },
];

export function HeroSection({ onStartVerify, onViewMethodology }: HeroSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="top" className="border-b border-[#E2DFD9] bg-[#FAF9F6]">
      <div className="mx-auto max-w-6xl px-6 py-12 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Column */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-xs font-medium tracking-wider text-[#5B5B58]">
                Editorial Verification &middot; Open Source Web Project
              </p>
              <h1 className="mt-4 font-display text-[clamp(2.35rem,4.2vw,3.6rem)] font-medium leading-[1.08] tracking-tight text-[#161616]">
                Verify headlines, articles, and viral claims with cited evidence.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#464643] sm:text-lg">
                Veritas Desk is a full-stack fake news detection website built to separate
                documented fact from distortion. Paste a claim, article excerpt, or URL to
                generate a structured credibility dossier backed by real web citations.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onStartVerify}
                className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#1B3B6F] px-6 py-3 text-sm font-medium text-white hover:bg-[#142D54] transition-colors whitespace-nowrap shrink-0"
              >
                Verify a Claim
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onViewMethodology}
                className="inline-flex cursor-pointer items-center gap-2 py-2 text-sm font-medium text-[#161616] underline decoration-[#C9C4BA] underline-offset-4 hover:decoration-[#161616] transition-colors whitespace-nowrap shrink-0"
              >
                Read Verification Rubric
              </button>
            </div>
          </div>

          {/* Right Documentary Photography Column */}
          <div className="lg:col-span-6">
            <div className="h-full overflow-hidden rounded-lg border border-[#E2DFD9] bg-[#F2F0EC]">
              {!imgFailed ? (
                <img
                  src="/src/assets/images/hero_factcheck_desk_1798298976626.jpg"
                  alt="Investigative researcher examining a broadsheet newspaper with a magnifying glass at a bright editorial desk"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="aspect-[16/10] w-full object-cover lg:h-full lg:aspect-auto"
                />
              ) : (
                <div className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#F2F0EC] to-[#E7E3DC] p-8 text-center lg:h-full">
                  <BookOpen className="h-10 w-10 text-[#5B5B58]" aria-hidden="true" />
                  <p className="font-display text-lg text-[#161616]">Veritas Desk Editorial Newsroom</p>
                  <p className="max-w-xs text-sm text-[#5B5B58]">
                    Source-backed claim verification and rhetorical analysis.
                  </p>
                </div>
              )}
            </div>
            <p className="mt-2.5 text-xs italic font-display text-[#5B5B58]">
              Fig. 1 — Source inspection and cross-referencing form the core of every dossier.
            </p>
          </div>
        </div>

        {/* Full-width 4-column capabilities strip below the split */}
        <div className="mt-14 grid grid-cols-1 gap-8 border-t border-[#E2DFD9] pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {CAPABILITIES.map((item) => (
            <div key={item.index} className="space-y-2">
              <p className="font-mono text-xs text-[#5B5B58] tabular-nums">{item.index}.</p>
              <h2 className="font-display text-lg font-medium text-[#161616]">{item.title}</h2>
              <p className="text-sm leading-relaxed text-[#5B5B58]">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
