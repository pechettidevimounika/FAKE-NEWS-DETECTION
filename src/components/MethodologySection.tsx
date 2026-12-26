import { useState } from 'react';
import { Scale } from 'lucide-react';

const PILLARS = [
  {
    number: '01',
    title: 'Source Corroboration',
    detail:
      'Every submission is cross-checked against live public reporting, peer-reviewed summaries, official statistics, and independent newsrooms rather than isolated viral posts.',
  },
  {
    number: '02',
    title: 'Claim Decomposition',
    detail:
      'Articles frequently mix accurate context with an exaggerated headline. Each verifiable statement is extracted and rated separately so nuance is never flattened.',
  },
  {
    number: '03',
    title: 'Rhetorical & Framing Audit',
    detail:
      'Misinformation often relies on urgency pressure, unnamed insiders, loaded adjectives, or out-of-context quotes. Excerpts are surfaced with plain-English explanations.',
  },
  {
    number: '04',
    title: 'Epistemic Humility',
    detail:
      'When public reporting is too recent, paywalled, or incomplete to confirm a claim, Veritas Desk assigns an Unverified verdict instead of guessing.',
  },
];

const VERDICT_DEFINITIONS = [
  {
    range: '80 – 100',
    label: 'Likely Accurate',
    meaning: 'Supported by multiple independent, reputable sources without material contradiction.',
  },
  {
    range: '50 – 79',
    label: 'Mixed or Misleading',
    meaning: 'Contains factual kernels alongside omissions, distorted numbers, or unsupported framing.',
  },
  {
    range: '0 – 49',
    label: 'Likely False',
    meaning: 'Core claims directly contradict established documentation, data, or primary reporting.',
  },
  {
    range: 'Variable',
    label: 'Unverified',
    meaning: 'Insufficient public evidence exists to establish accuracy or falsity confidently.',
  },
];

export function MethodologySection() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="methodology" className="border-b border-[#E2DFD9] bg-[#F2F0EC]/45 py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Sticky Editorial Photo & Verdict Key */}
          <div className="space-y-6 lg:col-span-5">
            <div>
              <p className="text-xs font-medium tracking-wider text-[#5B5B58]">Methodology</p>
              <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-[#161616] sm:text-4xl">
                How every claim is evaluated
              </h2>
            </div>

            <div className="overflow-hidden rounded-lg border border-[#E2DFD9] bg-[#F2F0EC]">
              {!imgFailed ? (
                <img
                  src="/src/assets/images/methodology_archive_1798298976126.jpg"
                  alt="Stacked archival reference notebooks, citation index cards in a limestone tray, and reading glasses on a stone desk"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="aspect-[4/3] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 bg-[#E8E5DE] p-6 text-center">
                  <Scale className="h-8 w-8 text-[#5B5B58]" aria-hidden="true" />
                  <p className="font-display text-base text-[#161616]">Editorial Verification Rubric</p>
                </div>
              )}
            </div>
            <p className="text-xs italic font-display text-[#5B5B58]">
              Fig. 2 — Structured citation indexing prioritizes transparent primary evidence over consensus rhetoric.
            </p>
          </div>

          {/* Right Rubric & Verdict Scale */}
          <div className="space-y-10 lg:col-span-7">
            <div className="divide-y divide-[#E2DFD9] border-t border-[#E2DFD9]">
              {PILLARS.map((pillar) => (
                <div key={pillar.number} className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:gap-4">
                  <span className="font-mono text-xs text-[#5B5B58] tabular-nums sm:col-span-2 sm:pt-1">
                    {pillar.number}
                  </span>
                  <div className="space-y-1.5 sm:col-span-10">
                    <h3 className="font-display text-xl font-medium text-[#161616]">
                      {pillar.title}
                    </h3>
                    <p className="max-w-prose text-sm leading-relaxed text-[#464643]">
                      {pillar.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <h3 className="font-display text-xl font-medium text-[#161616]">
                Verdict Definitions
              </h3>
              <div className="overflow-x-auto rounded-lg border border-[#E2DFD9] bg-white">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2DFD9] bg-[#FAF9F6] text-xs text-[#5B5B58]">
                      <th className="px-4 py-3 font-medium">Verdict</th>
                      <th className="px-4 py-3 font-medium whitespace-nowrap">Typical Score</th>
                      <th className="px-4 py-3 font-medium">Interpretation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2DFD9]">
                    {VERDICT_DEFINITIONS.map((row) => (
                      <tr key={row.label}>
                        <td className="px-4 py-3 font-medium text-[#161616] whitespace-nowrap">
                          {row.label}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-[#5B5B58] tabular-nums whitespace-nowrap">
                          {row.range}
                        </td>
                        <td className="px-4 py-3 text-[#464643]">{row.meaning}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
