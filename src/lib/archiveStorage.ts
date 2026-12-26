import type { FactCheckResult } from '../../shared/types';

const STORAGE_KEY = 'veritas_desk_archive_v1';
const MAX_ARCHIVE_ITEMS = 50;

export function loadArchive(): FactCheckResult[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is FactCheckResult =>
        Boolean(item && typeof item === 'object' && typeof item.id === 'string' && typeof item.verdict === 'string')
    );
  } catch {
    return [];
  }
}

export function saveArchive(items: FactCheckResult[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_ARCHIVE_ITEMS)));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function prependToArchive(entry: FactCheckResult): FactCheckResult[] {
  const existing = loadArchive().filter((item) => item.id !== entry.id);
  const updated = [entry, ...existing].slice(0, MAX_ARCHIVE_ITEMS);
  saveArchive(updated);
  return updated;
}

export function removeFromArchive(id: string): FactCheckResult[] {
  const updated = loadArchive().filter((item) => item.id !== id);
  saveArchive(updated);
  return updated;
}

export function clearArchive(): FactCheckResult[] {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return [];
}
