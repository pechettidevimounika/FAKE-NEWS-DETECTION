import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  onNavigate: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { id: 'verify-desk', label: 'Verify' },
  { id: 'archive', label: 'Archive' },
  { id: 'methodology', label: 'Methodology' },
  { id: 'project', label: 'Open Source' },
];

export function Header({ onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2DFD9] bg-[#FAF9F6]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-xl font-semibold tracking-tight text-[#161616] whitespace-nowrap shrink-0"
        >
          Veritas Desk
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5B5B58]"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleLinkClick(item.id)}
              className="cursor-pointer whitespace-nowrap shrink-0 py-1 underline-offset-4 hover:text-[#161616] hover:underline transition-colors"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('verify-desk')}
            className="hidden sm:inline-flex cursor-pointer items-center justify-center rounded-md bg-[#1B3B6F] px-4 py-2 text-sm font-medium text-white hover:bg-[#142D54] transition-colors whitespace-nowrap shrink-0"
          >
            Check a Claim
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md text-[#161616] hover:bg-[#F2F0EC] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E2DFD9] bg-[#FAF9F6] px-6 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className="flex min-h-[44px] cursor-pointer items-center text-left text-base font-medium text-[#161616] border-b border-[#E2DFD9]/70 last:border-b-0"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleLinkClick('verify-desk')}
              className="mt-2 flex min-h-[44px] cursor-pointer items-center justify-center rounded-md bg-[#1B3B6F] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#142D54]"
            >
              Check a Claim
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
