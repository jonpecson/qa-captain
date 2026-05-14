import { describe, it, expect } from 'vitest';
import * as paths from '../src/core/paths.js';

describe('paths', () => {
  const root = '/repo';

  it('resolves qaCaptainDir', () => {
    expect(paths.qaCaptainDir(root)).toBe('/repo/.qa-captain');
  });

  it('resolves contextDir', () => {
    expect(paths.contextDir(root)).toBe('/repo/.qa-captain/context');
  });

  it('resolves promptsDir', () => {
    expect(paths.promptsDir(root)).toBe('/repo/.qa-captain/prompts');
  });

  it('resolves reportsDir', () => {
    expect(paths.reportsDir(root)).toBe('/repo/.qa-captain/reports');
  });

  it('resolves projectContextDir', () => {
    expect(paths.projectContextDir(root)).toBe('/repo/.qa-captain/project-context');
  });

  it('resolves configPath', () => {
    expect(paths.configPath(root)).toBe('/repo/.qa-captain/config.yml');
  });

  it('resolves claudeCommandsDir', () => {
    expect(paths.claudeCommandsDir(root)).toBe('/repo/.claude/commands');
  });

  it('resolves claudeCommandPath', () => {
    expect(paths.claudeCommandPath(root)).toBe('/repo/.claude/commands/qa-handoff.md');
  });

  it('resolves claudeSkillDir', () => {
    expect(paths.claudeSkillDir(root)).toBe('/repo/.claude/skills/qa-handoff');
  });

  it('resolves claudeSkillPath', () => {
    expect(paths.claudeSkillPath(root)).toBe('/repo/.claude/skills/qa-handoff/SKILL.md');
  });
});
