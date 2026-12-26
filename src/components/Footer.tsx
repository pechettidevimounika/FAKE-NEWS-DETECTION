interface FooterProps {
  onNavigate: (sectionId: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#E2DFD9] bg-[#F2F0EC]">
      <div className="mx-auto max-w-6xl px-6 py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="font-display text-xl font-semibold tracking-tight text-[#161616]">
              Veritas Desk
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#5B5B58]">
              An open-source editorial website for verifying news claims, full articles, and
              public web links through structured analysis and live source corroboration.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-[#161616]">Navigation</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#5B5B58]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('verify-desk')}
                  className="cursor-pointer hover:text-[#161616] hover:underline underline-offset-4"
                >
                  Verify a Claim
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('archive')}
                  className="cursor-pointer hover:text-[#161616] hover:underline underline-offset-4"
                >
                  Verification Archive
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('methodology')}
                  className="cursor-pointer hover:text-[#161616] hover:underline underline-offset-4"
                >
                  Methodology
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('project')}
                  className="cursor-pointer hover:text-[#161616] hover:underline underline-offset-4"
                >
                  Open Source Overview
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-[#161616]">Editorial Notice</h3>
            <p className="mt-3 text-sm leading-relaxed text-[#5B5B58]">
              Automated verification supports critical reading and should be paired with
              direct inspection of linked primary sources for high-stakes decisions.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[#D8D4CC] pt-6 text-xs text-[#5B5B58] sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} Veritas Desk &middot; Released under MIT License.</p>
          <p>React &middot; TypeScript &middot; Tailwind CSS &middot; Express</p>
        </div>
      </div>
    </footer>
  );
}
