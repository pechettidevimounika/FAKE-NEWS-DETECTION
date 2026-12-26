# Contributing to Veritas Desk

Thank you for your interest in contributing to Veritas Desk.

## Development Workflow

1. Fork the repository and create a branch from `main`.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env` and configure your local environment.
4. Run `npm run dev` to launch the local development server on port 3000.
5. Make focused, well-typed changes following the existing file organization (`shared/`, `src/components/`, `src/lib/`, `server.ts`).
6. Run `npm run lint` and `npm run build` before submitting a pull request.

## Pull Request Guidelines

- Keep pull requests focused on a single feature or fix.
- Do not commit `.env` files, API keys, or generated `dist/` bundles.
- Ensure all UI text maintains clear, accessible contrast and works across desktop and mobile viewports.
- Avoid silently masking upstream errors with fabricated verification verdicts.

## Reporting Issues

When opening an issue, please include:
- Steps to reproduce
- Expected vs. actual behavior
- Browser / Node.js version
