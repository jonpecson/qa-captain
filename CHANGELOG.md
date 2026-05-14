# Changelog

## [0.2.0] - 2025-05-14

### Added

- Native Claude Code Skill at `.claude/skills/qa-handoff/SKILL.md`
- `init` now scaffolds the Skill by default instead of legacy command
- `doctor` checks for Skill presence with legacy command fallback warning
- Skill supports `$ARGUMENTS` for optional QA focus areas
- New tests for init, doctor, and Skill template validation

### Changed

- `init` creates `.claude/skills/qa-handoff/SKILL.md` instead of `.claude/commands/qa-handoff.md`
- `doctor` checks for Claude Skill (preferred) with legacy command compatibility
- Updated README with Skill-first documentation and migration guide

### Compatibility

- Existing `.claude/commands/qa-handoff.md` files are preserved and continue to work
- Skills take precedence over commands sharing the same slash name

## [0.1.0] - 2025-05-14

### Added

- `qa-captain init` — Initialize QA Captain in a git repository
- `qa-captain prepare` — Prepare QA context bundle from branch diff
- `qa-captain doctor` — Check setup and dependencies
- Dynamic prompt generation with embedded metadata
- Diff truncation (drops largest files first, preserves full file list)
- Risk signal detection from configurable keywords
- `.claude/commands/qa-handoff.md` slash command for Claude Code
- Project context starters (product.md, architecture.md, test-conventions.md)
- JSON and Markdown report schemas
