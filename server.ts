import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import { GoogleGenAI } from '@google/genai';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import type {
  ClaimStatus,
  ConfidenceLevel,
  ExtractedClaim,
  FactCheckMetrics,
  FactCheckRequest,
  FactCheckResult,
  GroundedSource,
  InputMode,
  ManipulationSignal,
  SignalSeverity,
  VerdictType,
} from './shared/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const app = express();
app.use(express.json({ limit: '1mb' }));

// Baseline security headers (omitting X-Frame-Options so preview iframes remain functional)
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Simple sliding-window rate limiter per client IP
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;
const ipHits = new Map<string, number[]>();

function rateLimit(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const timestamps = (ipHits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    res.status(429).json({
      error: 'Too many verification requests. Please wait a minute before checking another claim.',
    });
    return;
  }
  timestamps.push(now);
  ipHits.set(ip, timestamps);
  next();
}

const VALID_MODES = new Set<InputMode>(['claim', 'article', 'url']);
const VALID_VERDICTS = new Set<VerdictType>([
  'likely_true',
  'mixed_misleading',
  'likely_false',
  'unverified',
]);
const VALID_CLAIM_STATUS = new Set<ClaimStatus>([
  'supported',
  'disputed',
  'refuted',
  'unverified',
]);
const VALID_SEVERITIES = new Set<SignalSeverity>(['low', 'moderate', 'high']);
const VALID_CONFIDENCE = new Set<ConfidenceLevel>(['low', 'medium', 'high']);

const VERDICT_LABELS: Record<VerdictType, string> = {
  likely_true: 'Likely Accurate',
  mixed_misleading: 'Mixed or Misleading',
  likely_false: 'Likely False',
  unverified: 'Unverified',
};

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    verdict: {
      type: 'string',
      enum: ['likely_true', 'mixed_misleading', 'likely_false', 'unverified'],
    },
    confidence: {
      type: 'string',
      enum: ['low', 'medium', 'high'],
    },
    headlineSummary: {
      type: 'string',
      description: 'One crisp neutral editorial sentence summarizing the verification outcome.',
    },
    detailedSummary: {
      type: 'string',
      description: 'Two to four sentences explaining the key evidence, consensus, or contradictions found.',
    },
    metrics: {
      type: 'object',
      properties: {
        credibilityScore: { type: 'number' },
        factualConsistency: { type: 'number' },
        sourceTransparency: { type: 'number' },
        languageNeutrality: { type: 'number' },
      },
      required: [
        'credibilityScore',
        'factualConsistency',
        'sourceTransparency',
        'languageNeutrality',
      ],
    },
    claims: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          claim: { type: 'string' },
          status: {
            type: 'string',
            enum: ['supported', 'disputed', 'refuted', 'unverified'],
          },
          explanation: { type: 'string' },
        },
        required: ['claim', 'status', 'explanation'],
      },
    },
    manipulationSignals: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          type: { type: 'string' },
          severity: {
            type: 'string',
            enum: ['low', 'moderate', 'high'],
          },
          excerpt: { type: 'string' },
          explanation: { type: 'string' },
        },
        required: ['type', 'severity', 'excerpt', 'explanation'],
      },
    },
    recommendations: {
      type: 'array',
      items: { type: 'string' },
    },
    limitations: {
      type: 'string',
    },
  },
  required: [
    'verdict',
    'confidence',
    'headlineSummary',
    'detailedSummary',
    'metrics',
    'claims',
    'manipulationSignals',
    'recommendations',
    'limitations',
  ],
};

function clampScore(value: unknown, fallback = 50): number {
  const num = typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function safeDomain(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return 'source';
  }
}

function isPublicHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('172.16.') ||
      host.endsWith('.local') ||
      host.endsWith('.internal')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function parseJsonResponse(raw: string): Record<string, unknown> {
  const trimmed = raw.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  try {
    return JSON.parse(candidate) as Record<string, unknown>;
  } catch {
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(candidate.slice(start, end + 1)) as Record<string, unknown>;
    }
    throw new Error('Structured verification report could not be parsed.');
  }
}

function extractGroundedSources(interaction: unknown): GroundedSource[] {
  const seen = new Set<string>();
  const sources: GroundedSource[] = [];
  const steps =
    interaction && typeof interaction === 'object' && Array.isArray((interaction as { steps?: unknown[] }).steps)
      ? (interaction as { steps: Array<Record<string, unknown>> }).steps
      : [];

  for (const step of steps) {
    if (step?.type !== 'model_output' || !Array.isArray(step.content)) continue;
    for (const block of step.content as Array<Record<string, unknown>>) {
      if (block?.type !== 'text' || !Array.isArray(block.annotations)) continue;
      for (const ann of block.annotations as Array<Record<string, unknown>>) {
        if (ann?.type !== 'url_citation' || typeof ann.url !== 'string') continue;
        if (!isPublicHttpUrl(ann.url)) continue;
        const normalized = ann.url.trim();
        if (seen.has(normalized)) continue;
        seen.add(normalized);
        const domain = safeDomain(normalized);
        const title =
          typeof ann.title === 'string' && ann.title.trim().length > 0
            ? ann.title.trim()
            : domain;
        sources.push({ title, url: normalized, domain });
      }
    }
  }
  return sources.slice(0, 12);
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

app.post('/api/analyze', rateLimit, async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'The verification service is not configured on this server yet.',
      });
      return;
    }

    const body = req.body as Partial<FactCheckRequest> | undefined;
    const mode = body?.mode;
    const rawContent = typeof body?.content === 'string' ? body.content.trim() : '';
    const sourceTitle =
      typeof body?.sourceTitle === 'string' ? body.sourceTitle.trim().slice(0, 200) : undefined;

    if (!mode || !VALID_MODES.has(mode)) {
      res.status(400).json({ error: 'Please select a valid verification mode.' });
      return;
    }

    if (rawContent.length < 8) {
      res.status(400).json({
        error: 'Please enter at least a short claim, headline, or article URL to verify.',
      });
      return;
    }

    if (rawContent.length > 15000) {
      res.status(400).json({
        error: 'Submitted text exceeds the 15,000-character limit. Please shorten the excerpt.',
      });
      return;
    }

    if (mode === 'url' && !isPublicHttpUrl(rawContent)) {
      res.status(400).json({
        error: 'Please provide a valid public http:// or https:// article URL.',
      });
      return;
    }

    const containsUrl = mode === 'url' || /https?:\/\/\S+/i.test(rawContent);
    const tools: Array<{ type: 'google_search' } | { type: 'url_context' }> = [
      { type: 'google_search' },
    ];
    if (containsUrl) {
      tools.push({ type: 'url_context' });
    }

    const systemInstruction = `You are Veritas Desk, a rigorous, non-partisan investigative fact-checking editor.
Evaluate the user's submitted headline, claim, article excerpt, or article URL using live web corroboration.

Rules:
1. Cross-reference factual assertions against credible, primary, and independent sources via web search.
2. When given a URL, fetch and analyze the article's actual claims, framing, and cited sources before verifying.
3. Decompose the submission into 2 to 6 distinct, verifiable factual claims and assign each one a status: "supported", "disputed", "refuted", or "unverified".
4. Identify any rhetorical or manipulation signals (for example: sensationalist framing, false urgency, missing primary attribution, cherry-picked statistics, emotional loading, or out-of-context quotes). If none are present, return an empty array.
5. Score honestly from 0 to 100:
   - credibilityScore: overall reliability of the submission (80-100 strongly verified; 50-79 mixed/nuanced/partially unverified; 0-49 predominantly false or fabricated).
   - factualConsistency: alignment with documented facts and consensus evidence.
   - sourceTransparency: degree of named, primary, verifiable attribution.
   - languageNeutrality: absence of manipulative, hyperbolic, or emotionally coercive language.
6. If credible evidence is insufficient or the claim refers to private/unverifiable events, use verdict "unverified" and explain what evidence would resolve it.
7. Maintain a calm, sober broadsheet journalistic tone. Do not mention internal models, APIs, or prompts.
8. Return strictly valid JSON matching the requested schema.`;

    const modeLabel =
      mode === 'url'
        ? 'Article URL to inspect and verify'
        : mode === 'article'
        ? 'Article excerpt to decompose and verify'
        : 'Headline or factual claim to verify';

    const userPrompt = `${modeLabel}:${sourceTitle ? `\nDeclared publication or title: ${sourceTitle}` : ''}\n\n"""\n${rawContent}\n"""`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: userPrompt,
      system_instruction: systemInstruction,
      tools,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: RESPONSE_SCHEMA,
      },
    });

    const outputText = interaction.output_text;
    if (!outputText) {
      res.status(502).json({
        error: 'No verification report was returned. Please try again with a clearer claim or URL.',
      });
      return;
    }

    const parsed = parseJsonResponse(outputText);
    const sources = extractGroundedSources(interaction);

    const rawVerdict = parsed.verdict as VerdictType;
    const verdict: VerdictType = VALID_VERDICTS.has(rawVerdict) ? rawVerdict : 'unverified';

    const rawConfidence = parsed.confidence as ConfidenceLevel;
    const confidence: ConfidenceLevel = VALID_CONFIDENCE.has(rawConfidence)
      ? rawConfidence
      : 'medium';

    const rawMetrics = (parsed.metrics ?? {}) as Partial<FactCheckMetrics>;
    const metrics: FactCheckMetrics = {
      credibilityScore: clampScore(rawMetrics.credibilityScore, verdict === 'likely_true' ? 82 : verdict === 'likely_false' ? 20 : 50),
      factualConsistency: clampScore(rawMetrics.factualConsistency, 50),
      sourceTransparency: clampScore(rawMetrics.sourceTransparency, 50),
      languageNeutrality: clampScore(rawMetrics.languageNeutrality, 50),
    };

    const claims: ExtractedClaim[] = Array.isArray(parsed.claims)
      ? parsed.claims
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .slice(0, 8)
          .map((item) => {
            const st = item.status as ClaimStatus;
            return {
              claim: typeof item.claim === 'string' ? item.claim.trim() : '',
              status: VALID_CLAIM_STATUS.has(st) ? st : 'unverified',
              explanation: typeof item.explanation === 'string' ? item.explanation.trim() : '',
            };
          })
          .filter((c) => c.claim.length > 0)
      : [];

    const manipulationSignals: ManipulationSignal[] = Array.isArray(parsed.manipulationSignals)
      ? parsed.manipulationSignals
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .slice(0, 6)
          .map((item) => {
            const sev = item.severity as SignalSeverity;
            return {
              type: typeof item.type === 'string' ? item.type.trim() : 'Rhetorical pattern',
              severity: VALID_SEVERITIES.has(sev) ? sev : 'low',
              excerpt: typeof item.excerpt === 'string' ? item.excerpt.trim() : '',
              explanation: typeof item.explanation === 'string' ? item.explanation.trim() : '',
            };
          })
          .filter((s) => s.explanation.length > 0)
      : [];

    const recommendations: string[] = Array.isArray(parsed.recommendations)
      ? parsed.recommendations
          .filter((r): r is string => typeof r === 'string' && r.trim().length > 0)
          .map((r) => r.trim())
          .slice(0, 5)
      : [];

    const result: FactCheckResult = {
      id: crypto.randomUUID(),
      checkedAt: new Date().toISOString(),
      mode,
      inputPreview:
        rawContent.length > 140 ? `${rawContent.slice(0, 140).trim()}…` : rawContent,
      originalInput: rawContent,
      sourceTitle: sourceTitle || undefined,
      verdict,
      verdictLabel: VERDICT_LABELS[verdict],
      confidence,
      headlineSummary:
        typeof parsed.headlineSummary === 'string' && parsed.headlineSummary.trim()
          ? parsed.headlineSummary.trim()
          : VERDICT_LABELS[verdict],
      detailedSummary:
        typeof parsed.detailedSummary === 'string' && parsed.detailedSummary.trim()
          ? parsed.detailedSummary.trim()
          : 'Review the claim breakdown and cited sources below for full verification context.',
      metrics,
      claims,
      manipulationSignals,
      sources,
      recommendations,
      limitations:
        typeof parsed.limitations === 'string' && parsed.limitations.trim()
          ? parsed.limitations.trim()
          : 'Automated corroboration depends on publicly accessible web reporting at the time of inspection.',
    };

    res.json(result);
  } catch (error: unknown) {
    console.error('Error in /api/analyze:', error);
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('429') || message.toLowerCase().includes('quota') || message.toLowerCase().includes('rate')) {
      res.status(429).json({
        error: 'Verification quota temporarily reached. Please try again in a moment.',
      });
      return;
    }
    if (message.includes('API_KEY') || message.includes('403') || message.includes('PERMISSION_DENIED')) {
      res.status(500).json({
        error: 'Unable to authenticate with the verification service. Please check server configuration.',
      });
      return;
    }
    res.status(500).json({
      error: 'Verification failed unexpectedly. Please review your input and try again.',
    });
  }
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Veritas Desk server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
