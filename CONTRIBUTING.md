# Contributing to QA Captain

Thanks for your interest in contributing!

## Development Setup

```bash
git clone https://github.com/jonpecson/qa-captain.git
cd qa-captain
npm install
npm run build
npm test
```

## Scripts

- `npm run build` — Compile TypeScript
- `npm test` — Run tests
- `npm run dev` — Run CLI via tsx (no build needed)
- `npm run format` — Format code with Prettier
- `npm run format:check` — Check formatting

## Pull Request Guidelines

1. Fork the repo and create your branch from `main`
2. Add tests for any new functionality
3. Ensure `npm test` and `npm run format:check` pass
4. Write a clear PR description

## Reporting Issues

Open an issue at https://github.com/jonpecson/qa-captain/issues with:

- Steps to reproduce
- Expected vs actual behavior
- Node.js and Git versions
