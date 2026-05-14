import { describe, it, expect } from 'vitest';
import { claudeSkillTemplate } from '../src/templates/claude-skill.js';

describe('claude skill template', () => {
  it('contains YAML frontmatter with name', () => {
    expect(claudeSkillTemplate).toMatch(/^---\n/);
    expect(claudeSkillTemplate).toContain('name: qa-handoff');
  });

  it('contains description in frontmatter', () => {
    expect(claudeSkillTemplate).toMatch(/description:.*QA/);
  });

  it('sets disable-model-invocation to true', () => {
    expect(claudeSkillTemplate).toContain('disable-model-invocation: true');
  });

  it('contains argument-hint', () => {
    expect(claudeSkillTemplate).toContain('argument-hint:');
  });

  it('references context files', () => {
    expect(claudeSkillTemplate).toContain('.qa-captain/context/metadata.json');
    expect(claudeSkillTemplate).toContain('.qa-captain/context/files.json');
    expect(claudeSkillTemplate).toContain('.qa-captain/context/commits.txt');
    expect(claudeSkillTemplate).toContain('.qa-captain/context/diff.patch');
  });

  it('references the prompt contract', () => {
    expect(claudeSkillTemplate).toContain('.qa-captain/prompts/qa-handoff.prompt.md');
  });

  it('references report output paths', () => {
    expect(claudeSkillTemplate).toContain('.qa-captain/reports/latest-handoff.md');
    expect(claudeSkillTemplate).toContain('.qa-captain/reports/latest-handoff.json');
  });

  it('supports $ARGUMENTS for optional user guidance', () => {
    expect(claudeSkillTemplate).toContain('$ARGUMENTS');
  });

  it('includes anti-hallucination rules', () => {
    expect(claudeSkillTemplate).toContain('No hallucination');
    expect(claudeSkillTemplate).toContain('OBSERVATION');
    expect(claudeSkillTemplate).toContain('INFERENCE');
  });

  it('instructs user to run prepare if context is missing', () => {
    expect(claudeSkillTemplate).toContain('qa-captain prepare');
  });
});
