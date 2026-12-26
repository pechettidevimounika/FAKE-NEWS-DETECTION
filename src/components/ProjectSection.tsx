const ARCHITECTURE_ITEMS = [
  {
    path: 'server.ts',
    role: 'Express API server with rate limiting, input validation, live web-grounded verification route (/api/analyze), and Vite/static serving.',
  },
  {
    path: 'shared/types.ts',
    role: 'Strict shared TypeScript contracts for requests, verdicts, claim breakdowns, manipulation signals, metrics, and citations.',
  },
  {
    path: 'src/components/',
    role: 'Modular editorial UI: Header, HeroSection, VerifierSection, ReportView, ArchiveSection, MethodologySection, and ProjectSection.',
  },
  {
    path: 'src/lib/',
    role: 'Client utilities for verdict styling, Markdown/JSON/CSV dossier exports, sample submissions, and localStorage archive persistence.',
  },
  {
    path: 'README.md · LICENSE',
    role: 'Repository documentation, project structure overview, API contract reference, contribution guide, and MIT license.',
  },
];

export function ProjectSection() {
  return (
    <section id="project" className="bg-[#FAF9F6] py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="space-y-4 lg:col-span-5">
            <p className="text-xs font-medium tracking-wider text-[#5B5B58]">
              Open Source Project
            </p>
            <h2 className="font-display text-3xl font-medium tracking-tight text-[#161616] sm:text-4xl">
              Structured for GitHub publication
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-[#464643]">
              Every layer of Veritas Desk lives in a clean, strictly typed TypeScript monorepo.
              Clone, build, deploy, or extend the verification schema with full separation
              between browser UI and server-side verification routes.
            </p>

            <dl className="grid grid-cols-2 gap-6 border-t border-[#E2DFD9] pt-6 text-sm">
              <div>
                <dt className="text-xs text-[#5B5B58]">Frontend</dt>
                <dd className="mt-1 font-medium text-[#161616]">React 19 &middot; Tailwind v4</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5B5B58]">Backend</dt>
                <dd className="mt-1 font-medium text-[#161616]">Express &middot; TypeScript</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5B5B58]">Persistence</dt>
                <dd className="mt-1 font-medium text-[#161616]">Browser Archive &amp; Export</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5B5B58]">License</dt>
                <dd className="mt-1 font-medium text-[#161616]">MIT Open Source</dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-lg border border-[#E2DFD9] bg-white">
              <div className="border-b border-[#E2DFD9] bg-[#FAF9F6] px-5 py-3 text-xs font-medium text-[#5B5B58]">
                Repository Layout
              </div>
              <dl className="divide-y divide-[#E2DFD9]">
                {ARCHITECTURE_ITEMS.map((item) => (
                  <div
                    key={item.path}
                    className="grid grid-cols-1 gap-1.5 px-5 py-4 sm:grid-cols-12 sm:gap-4"
                  >
                    <dt className="font-mono text-xs font-medium text-[#1B3B6F] sm:col-span-4">
                      {item.path}
                    </dt>
                    <dd className="text-sm leading-relaxed text-[#464643] sm:col-span-8">
                      {item.role}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
