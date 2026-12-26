import { useState } from 'react';
import type { FactCheckResult } from '../shared/types';
import {
  clearArchive,
  loadArchive,
  prependToArchive,
  removeFromArchive,
} from './lib/archiveStorage';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { VerifierSection } from './components/VerifierSection';
import { ArchiveSection } from './components/ArchiveSection';
import { MethodologySection } from './components/MethodologySection';
import { ProjectSection } from './components/ProjectSection';
import { Footer } from './components/Footer';

export default function App() {
  const [archive, setArchive] = useState<FactCheckResult[]>(() => loadArchive());
  const [activeResult, setActiveResult] = useState<FactCheckResult | null>(null);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleResultCreated = (result: FactCheckResult) => {
    setActiveResult(result);
    setArchive(prependToArchive(result));
  };

  const handleOpenArchiveItem = (item: FactCheckResult) => {
    setActiveResult(item);
    window.setTimeout(() => {
      const target = document.getElementById('verification-dossier') || document.getElementById('verify-desk');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const handleDeleteArchiveItem = (id: string) => {
    setArchive(removeFromArchive(id));
    setActiveResult((current) => (current?.id === id ? null : current));
  };

  const handleClearArchive = () => {
    setArchive(clearArchive());
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#161616]">
      <Header onNavigate={scrollToSection} />
      <main>
        <HeroSection
          onStartVerify={() => scrollToSection('verify-desk')}
          onViewMethodology={() => scrollToSection('methodology')}
        />
        <VerifierSection
          activeResult={activeResult}
          onResultCreated={handleResultCreated}
          onClearActiveResult={() => setActiveResult(null)}
        />
        <ArchiveSection
          items={archive}
          onOpenItem={handleOpenArchiveItem}
          onDeleteItem={handleDeleteArchiveItem}
          onClearAll={handleClearArchive}
          onStartVerify={() => scrollToSection('verify-desk')}
        />
        <MethodologySection />
        <ProjectSection />
      </main>
      <Footer onNavigate={scrollToSection} />
    </div>
  );
}
