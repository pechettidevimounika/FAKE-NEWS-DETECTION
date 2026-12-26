# Veritas Desk — Fake News Detection & Claim Verification Website

Veritas Desk is a full-stack editorial fake news detection and claim verification website built with **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Express**. Submit a news headline, full article excerpt, or public article URL to receive a structured verification dossier featuring a credibility verdict, claim-by-claim breakdown, rhetorical manipulation signals, and grounded web source citations.

## Features

- **Three Verification Modes**: Check a single headline/claim, decompose a full article excerpt (up to 15,000 characters), or inspect a public `http://` / `https://` article URL.
- **Structured Verification Dossiers**:
  - Clear verdict (`Likely Accurate`, `Mixed or Misleading`, `Likely False`, or `Unverified`) paired with confidence level and overall credibility score (0–100).
  - Evaluation sub-scores for **Factual Consistency**, **Source Transparency**, and **Language Neutrality**.
  - **Claim-by-Claim Breakdown** isolating individual assertions with `Supported`, `Disputed`, `Refuted`, or `Unverified` status.
  - **Rhetorical & Framing Signal Audit** flagging urgency tactics, unnamed insiders, loaded wording, and missing attribution with exact quoted excerpts.
  - **Corroborating Web Sources** extracted directly from live web search grounding citations.
- **Browser Archive & Exports**: Completed dossiers are stored locally in `localStorage` with instant search, verdict filtering, deletion, Markdown copy, JSON download, print-friendly formatting, and CSV archive export.
- **Sample Submissions**: One-click sample headlines, viral posts, and URLs to test the verification pipeline immediately.
- **Hardened Backend API**: Express `/api/analyze` route with strict input validation, URL safety checks, sliding-window per-IP rate limiting, and server-side verification calls.

## Tech Stack

- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend**: Express, TypeScript (`tsx` in development)
- **Verification Engine**: `@google/genai` server-side Interactions API with Google Search grounding and URL context
- **Client Persistence**: Browser `localStorage`

## Project Structure

```text
.
├── server.ts                  # Express server, /api/analyze route, rate limiting & Vite middleware
├── shared/
│   └── types.ts               # Shared TypeScript interfaces between client and server
├── src/
│   ├── App.tsx                # Website layout and archive state orchestration
│   ├── main.tsx               # React entry point
│   ├── index.css              # Tailwind CSS v4 theme tokens, typography & print styles
│   ├── assets/images/         # Editorial photography assets
│   ├── components/
│   │   ├── Header.tsx         # 3-zone top navigation bar with responsive menu
│   │   ├── HeroSection.tsx    # Editorial broadsheet hero and capabilities strip
│   │   ├── VerifierSection.tsx# Interactive verification form & sample claim loader
│   │   ├── ReportView.tsx     # Full verification dossier with margin source rail & exports
│   │   ├── ArchiveSection.tsx # Searchable, filterable browser archive with CSV export
│   │   ├── MethodologySection.tsx # Verification rubric & verdict definitions
│   │   ├── ProjectSection.tsx # Open-source repository layout overview
│   │   └── Footer.tsx         # Website footer and editorial notice
│   └── lib/
│       ├── archiveStorage.ts  # localStorage CRUD helpers
│       ├── sampleClaims.ts    # Built-in sample submissions for quick testing
│       └── verdictMeta.ts     # Verdict styling, formatters & Markdown/CSV/JSON exporters
├── .env.example               # Environment variable template
├── .gitignore
├── CONTRIBUTING.md
├── LICENSE
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Getting Started

### Prerequisites

- **Node.js** 22+ (or Node.js 20+ with `tsx`)
- **npm** 10+
- A valid Gemini API key

### Local Setup

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd veritas-desk
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   Copy `.env.example` to `.env` and populate the required values:

   ```bash
   cp .env.example .env
   ```

   | Variable | Description |
   | --- | --- |
   | `GEMINI_API_KEY` | Server-side API key used by `/api/analyze` |
   | `PORT` | Optional server port (defaults to `3000`) |
   | `APP_URL` | Optional public base URL for deployment |

4. **Start the development server**

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000` in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Runs Express + Vite development server on port 3000 |
| `npm run build` | Builds production frontend bundle into `dist/` |
| `npm run start` | Runs production server (`NODE_ENV=production node server.ts`) |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |
| `npm run clean` | Removes build artifacts (`dist/` and `server.js`) |

## API Reference

### `GET /api/health`

Returns service health status:

```json
{ "status": "ok" }
```

### `POST /api/analyze`

Verifies a submitted headline, article excerpt, or public URL.

**Request Body**

```json
{
  "mode": "claim",
  "content": "Claim text, article excerpt, or public https:// URL",
  "sourceTitle": "Optional outlet or context label"
}
```

- `mode`: `"claim" | "article" | "url"`
- `content`: Required string (8 to 15,000 characters)
- `sourceTitle`: Optional string (up to 200 characters)

**Response (`200 OK`)**

Returns a typed `FactCheckResult` JSON object containing `id`, `checkedAt`, `verdict`, `verdictLabel`, `confidence`, `headlineSummary`, `detailedSummary`, `metrics`, `claims`, `manipulationSignals`, `sources`, `recommendations`, and `limitations`.

## Security & Privacy Notes

- Verification requests are sent with `store: false` so user inputs are not retained on the API server after analysis.
- All external verification calls happen server-side; secrets are never bundled into the client.
- Public URL checks reject loopback and private network hostnames.
- Never commit `.env` files containing real credentials to GitHub (`.gitignore` already excludes `.env*`).

## Contributing

Contributions are welcome. Please review [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a pull request.

## License

Released under the [MIT License](./LICENSE).
