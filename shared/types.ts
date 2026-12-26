export type InputMode = 'claim' | 'article' | 'url';

export type VerdictType =
  | 'likely_true'
  | 'mixed_misleading'
  | 'likely_false'
  | 'unverified';

export type ClaimStatus = 'supported' | 'disputed' | 'refuted' | 'unverified';

export type SignalSeverity = 'low' | 'moderate' | 'high';

export type ConfidenceLevel = 'low' | 'medium' | 'high';

export interface FactCheckRequest {
  mode: InputMode;
  content: string;
  sourceTitle?: string;
}

export interface ExtractedClaim {
  claim: string;
  status: ClaimStatus;
  explanation: string;
}

export interface ManipulationSignal {
  type: string;
  severity: SignalSeverity;
  excerpt: string;
  explanation: string;
}

export interface GroundedSource {
  title: string;
  url: string;
  domain: string;
  note?: string;
}

export interface FactCheckMetrics {
  credibilityScore: number;
  factualConsistency: number;
  sourceTransparency: number;
  languageNeutrality: number;
}

export interface FactCheckResult {
  id: string;
  checkedAt: string;
  mode: InputMode;
  inputPreview: string;
  originalInput: string;
  sourceTitle?: string;
  verdict: VerdictType;
  verdictLabel: string;
  confidence: ConfidenceLevel;
  headlineSummary: string;
  detailedSummary: string;
  metrics: FactCheckMetrics;
  claims: ExtractedClaim[];
  manipulationSignals: ManipulationSignal[];
  sources: GroundedSource[];
  recommendations: string[];
  limitations: string;
}

export interface SampleClaim {
  id: string;
  category: string;
  mode: InputMode;
  title: string;
  content: string;
}
